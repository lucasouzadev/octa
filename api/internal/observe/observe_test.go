package observe

import (
	"errors"
	"net/http"
	"strings"
	"testing"

	"github.com/getsentry/sentry-go"
	"github.com/getsentry/sentry-go/attribute"
)

func TestRedactRemovesLinksIPsAndTokens(t *testing.T) {
	in := `Get "https://www.youtube.com/watch?v=abc&si=x": dial tcp 203.0.113.9:443 from www.tiktok.com/@someone/video/1 token Zx8kL0pQ7rT2vW9yA1bC3dE5`
	out := Redact(in)
	for _, leak := range []string{"youtube.com", "203.0.113.9", "tiktok.com/@someone", "Zx8kL0pQ7rT2vW9yA1bC3dE5"} {
		if strings.Contains(out, leak) {
			t.Fatalf("leaked %q in %q", leak, out)
		}
	}
}

func TestScrubEventDropsRequestUserAndBreadcrumbs(t *testing.T) {
	e := &sentry.Event{
		Message:     "failed https://youtu.be/x",
		Request:     &sentry.Request{URL: "https://api/v1/resolve?url=https://youtu.be/x", Data: `{"url":"https://youtu.be/x"}`},
		User:        sentry.User{IPAddress: "203.0.113.9"},
		Breadcrumbs: []*sentry.Breadcrumb{{Message: "https://youtu.be/x"}},
		ServerName:  "host-1",
		Exception:   []sentry.Exception{{Value: "resolve_internal: Get \"https://youtu.be/x\""}},
		Tags:        map[string]string{"error_code": "resolve_internal"},
		Spans:       []*sentry.Span{{Description: "GET https://www.youtube.com/oembed?url=x", Data: map[string]any{"url": "https://youtu.be/x"}}},
	}
	out := ScrubEvent(e)
	if out.Request != nil || out.User.IPAddress != "" || out.Breadcrumbs != nil || out.ServerName != "" {
		t.Fatalf("request/user/breadcrumbs/server kept: %+v", out)
	}
	if strings.Contains(out.Message+out.Exception[0].Value+out.Spans[0].Description+out.Spans[0].Data["url"].(string), "youtu") {
		t.Fatalf("link leaked: %+v", out)
	}
	if out.Tags["error_code"] != "resolve_internal" {
		t.Fatalf("tag lost: %v", out.Tags)
	}
}

func TestScrubLogRedactsBodyAndStringAttributes(t *testing.T) {
	l := &sentry.Log{Body: "slow https://youtu.be/x", Attributes: map[string]attribute.Value{"url": attribute.StringValue("https://youtu.be/x"), "ms": attribute.IntValue(12)}}
	out := ScrubLog(l)
	if strings.Contains(out.Body+out.Attributes["url"].AsString(), "youtu") {
		t.Fatalf("link leaked: %+v", out)
	}
	if out.Attributes["ms"].AsInt64() != 12 {
		t.Fatalf("number changed")
	}
}

func TestDisabledWithoutDSN(t *testing.T) {
	Enabled = false
	flush, err := Init(Config{})
	if err != nil || Enabled {
		t.Fatalf("Init without DSN: enabled=%v err=%v", Enabled, err)
	}
	flush()
	h := http.HandlerFunc(func(http.ResponseWriter, *http.Request) {})
	if got := Middleware(h); got == nil {
		t.Fatal("middleware nil")
	}
	CaptureError(t.Context(), "x", errors.New("boom")) // no-op, must not panic
}
