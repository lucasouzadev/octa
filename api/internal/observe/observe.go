// Package observe wires Sentry (errors, tracing, logs) into the API without ever sending a pasted
// link: the invariant "no logs of URLs beyond request-scoped debugging" (AGENTS.md) holds for Sentry
// too. Request data, users and breadcrumbs are dropped; error text is redacted; transactions are
// named by route ("POST /v1/resolve"). Without SENTRY_DSN nothing starts.
package observe

import (
	"context"
	"errors"
	"log/slog"
	"net/http"
	"regexp"
	"time"

	"github.com/getsentry/sentry-go"
	"github.com/getsentry/sentry-go/attribute"
	sentryhttp "github.com/getsentry/sentry-go/http"
	sentryslog "github.com/getsentry/sentry-go/slog"
)

// Config comes from the environment (SENTRY_DSN, SENTRY_ENVIRONMENT, SENTRY_RELEASE / RENDER_GIT_COMMIT).
type Config struct {
	DSN         string
	Environment string
	Release     string
}

// Enabled reports whether Init started the SDK.
var Enabled bool

// Init starts Sentry. The returned func flushes pending events on shutdown.
func Init(cfg Config) (func(), error) {
	if cfg.DSN == "" {
		return func() {}, nil
	}
	env := cfg.Environment
	if env == "" {
		env = "production"
	}
	rate := 0.2
	if env != "production" {
		rate = 1
	}
	err := sentry.Init(sentry.ClientOptions{
		Dsn:                   cfg.DSN,
		Environment:           env,
		Release:               cfg.Release,
		SendDefaultPII:        false,
		AttachStacktrace:      true,
		EnableTracing:         true,
		TracesSampleRate:      rate,
		MaxBreadcrumbs:        0,
		BeforeSend:            func(e *sentry.Event, _ *sentry.EventHint) *sentry.Event { return ScrubEvent(e) },
		BeforeSendTransaction: func(e *sentry.Event, _ *sentry.EventHint) *sentry.Event { return ScrubEvent(e) },
		BeforeSendLog:         ScrubLog,
		// Never ask the health check for traces: it is hit every few seconds by the host.
		IgnoreTransactions: []string{`^GET /healthz$`},
	})
	if err != nil {
		return func() {}, err
	}
	Enabled = true
	return func() { sentry.Flush(2 * time.Second) }, nil
}

// Middleware adds a hub, a transaction and panic capture to every request.
func Middleware(next http.Handler) http.Handler {
	if !Enabled {
		return next
	}
	return sentryhttp.New(sentryhttp.Options{Repanic: true}).Handle(next)
}

// Logger returns a slog handler that also sends logs to Sentry (when enabled).
func Logger(base slog.Handler) slog.Handler {
	if !Enabled {
		return base
	}
	sh := sentryslog.Option{LogLevel: []slog.Level{slog.LevelWarn, slog.LevelError, sentryslog.LevelFatal}}.NewSentryHandler(context.Background())
	return slog.NewMultiHandler(base, sh)
}

// CaptureError reports an unexpected failure with its stable code. The original error text is
// redacted first: fetch errors quote the upstream URL.
func CaptureError(ctx context.Context, code string, err error) {
	if !Enabled || err == nil {
		return
	}
	hub := sentry.GetHubFromContext(ctx)
	if hub == nil {
		hub = sentry.CurrentHub()
	}
	hub.WithScope(func(scope *sentry.Scope) {
		scope.SetTag("error_code", code)
		hub.CaptureException(errors.New(code + ": " + Redact(err.Error())))
	})
}

var (
	urlRe   = regexp.MustCompile(`(?i)\b(?:https?|wss?)://[^\s"']+`)
	hostRe  = regexp.MustCompile(`(?i)\b(?:www\.)?[\w-]+(?:\.[\w-]+)*\.(?:com|net|org|be|club|app|tv|io|br)/[^\s"']*`)
	tokenRe = regexp.MustCompile(`\b[A-Za-z0-9_-]{24,}\b`)
	ipRe    = regexp.MustCompile(`\b\d{1,3}(?:\.\d{1,3}){3}(?::\d+)?\b`)
)

// Redact removes URLs, hosts with paths, IPs and long tokens from text.
func Redact(s string) string {
	s = urlRe.ReplaceAllString(s, "<url>")
	s = hostRe.ReplaceAllString(s, "<url>")
	s = ipRe.ReplaceAllString(s, "<ip>")
	s = tokenRe.ReplaceAllString(s, "<token>")
	if len(s) > 300 {
		s = s[:300]
	}
	return s
}

// ScrubEvent drops the request, the user and breadcrumbs, and redacts messages.
func ScrubEvent(e *sentry.Event) *sentry.Event {
	if e == nil {
		return nil
	}
	e.Request = nil
	e.User = sentry.User{}
	e.Breadcrumbs = nil
	e.ServerName = ""
	e.Message = Redact(e.Message)
	for i := range e.Exception {
		e.Exception[i].Value = Redact(e.Exception[i].Value)
	}
	for k, v := range e.Tags {
		e.Tags[k] = Redact(v)
	}
	for _, sp := range e.Spans {
		if sp == nil {
			continue
		}
		sp.Description = Redact(sp.Description)
		for k, v := range sp.Data {
			if s, ok := v.(string); ok {
				sp.Data[k] = Redact(s)
			}
		}
	}
	return e
}

// ScrubLog redacts the message and string attributes of a log.
func ScrubLog(l *sentry.Log) *sentry.Log {
	if l == nil {
		return nil
	}
	l.Body = Redact(l.Body)
	for k, a := range l.Attributes {
		if a.Type() == attribute.STRING {
			l.Attributes[k] = attribute.StringValue(Redact(a.AsString()))
		}
	}
	return l
}
