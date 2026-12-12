<svelte:head><title>Como funciona · octa</title><meta name="description" content="Primeiros passos, instalação e backup da sua biblioteca de vídeos." /></svelte:head>

<main class="on-dark">
	<a href="/">← Minha biblioteca</a>
	<h1>Seu cinema, no seu aparelho.</h1>
	<section><h2>Cole, organize, assista.</h2><p>Cole um link do YouTube, Shorts, Reels, TikTok ou de um arquivo de vídeo. Agrupe em coleções, marque favoritos e assista com os controles oficiais. Um vídeo pode exigir login, restringir incorporações ou sair do ar; nesse caso, use o link original.</p><a href="/demo">Experimentar sem salvar nada</a></section>
	<section><h2>Instale pelo navegador.</h2><p>No Android, procure “Instalar app” no menu do Chrome. No iPhone e iPad, abra no Safari e use Compartilhar → Adicionar à Tela de Início. O nome e a disponibilidade da opção dependem do navegador. No iOS, use Colar um link; o compartilhamento direto para o app não é oferecido pelo sistema.</p></section>
	<section><h2>Guarde uma cópia.</h2><p>Links, coleções e progresso ficam neste navegador. Em Organizar → Dados → Exportar biblioteca, salve o JSON e guarde-o em local seguro. Para trocar de aparelho, abra o octa no outro navegador e use Importar arquivo. Importar novamente não duplica seus vídeos.</p><p>Limpar os dados do site, usar navegação privada ou perder o aparelho pode remover a biblioteca local. Não há conta nem cópia automática na nuvem. O arquivo exportado contém seus links: compartilhe apenas com quem quiser.</p></section>
	<section><h2>Offline e privacidade.</h2><p>A interface e a biblioteca podem abrir sem internet depois do primeiro carregamento. Os vídeos continuam nas plataformas de origem e precisam de rede. A API do octa recebe links para resolver metadados e conferir sua disponibilidade; ao reproduzir um vídeo, você também se conecta à plataforma responsável, sujeita às regras e à privacidade dela.</p></section>
</main>

<style>
	main { min-height: 100svh; padding: max(32px, env(safe-area-inset-top)) max(24px, calc((100vw - 720px) / 2)) max(48px, env(safe-area-inset-bottom)); background: var(--color-bg-dark); color: var(--color-text-dark); }
	h1 { font-family: var(--font-display); font-size: clamp(36px, 6vw, 56px); font-weight: 400; line-height: 1.15; margin-block: 48px; }
	section { margin-block: 36px; }
	h2 { font-size: 22px; }
	p { line-height: 1.65; color: var(--color-muted-on-dark); }
	a { display: inline-block; color: inherit; padding-block: 12px; text-underline-offset: 5px; }
</style>
