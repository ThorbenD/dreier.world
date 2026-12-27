import type { Command, TerminalContext } from '../types';
import { readHome } from '../i18n';

const L = (ctx: TerminalContext, en: string, de: string) => (ctx.lang === 'de' ? de : en);
const more = (ctx: TerminalContext) => L(ctx, '→ open in reading mode', '→ im Lesemodus öffnen');

export const whoami: Command = {
  name: 'whoami',
  summary: { en: 'Who is this?', de: 'Wer ist das?' },
  run(_args, ctx) {
    const s = ctx.index.site;
    ctx.print(s.name, { style: 'heading' });
    ctx.print(s.role, { style: 'accent' });
    ctx.print(s.bio);
    ctx.printSuggestions(['about', 'cv', 'projects', 'contact']);
  },
};

export const about: Command = {
  name: 'about',
  aliases: ['ueber', 'über'],
  summary: { en: 'About me', de: 'Über mich' },
  run(_args, ctx) {
    ctx.print(ctx.index.pages.about.body, { style: 'file' });
    ctx.printLink(more(ctx), ctx.index.pages.about.url);
    ctx.printSuggestions(['cv', 'projects', 'now', 'contact']);
  },
};

export const now: Command = {
  name: 'now',
  summary: { en: 'What I am working on now', de: 'Woran ich gerade arbeite' },
  run(_args, ctx) {
    ctx.print(ctx.index.pages.now.body, { style: 'file' });
    ctx.printLink(more(ctx), ctx.index.pages.now.url);
  },
};

export const projects: Command = {
  name: 'projects',
  aliases: ['projekte'],
  summary: { en: 'My projects', de: 'Meine Projekte' },
  run(_args, ctx) {
    for (const p of ctx.index.projects) {
      ctx.printCommand(p.title, `cat ~/projects/${p.slug}.md`, { style: 'heading' });
      ctx.print(`${p.status} · ${p.stack.join(', ')}`, { style: 'dim' });
      ctx.print(p.summary);
      for (const l of p.links) ctx.printLink(l.label, l.href);
      ctx.printLink(more(ctx), p.url);
    }
    ctx.printSuggestions(['cv', 'blog', 'contact', 'journey']);
  },
};

function postBadge(ctx: TerminalContext, lang?: string) {
  return lang && lang !== ctx.lang ? ` [${lang.toUpperCase()}]` : '';
}

export const blog: Command = {
  name: 'blog',
  aliases: ['posts', 'artikel'],
  summary: { en: 'List my articles', de: 'Listet meine Artikel' },
  run(_args, ctx) {
    for (const p of ctx.index.posts) {
      ctx.printCommand(`${p.date}  ${p.title}${postBadge(ctx, p.lang)}`, `read ${p.slug}`, { style: 'heading' });
      ctx.print(p.description, { style: 'dim' });
    }
    const first = ctx.index.posts[0];
    ctx.printSuggestions([...(first ? [`read ${first.slug}`] : []), 'projects', 'cv', 'contact']);
  },
};

export const read: Command = {
  name: 'read',
  aliases: ['lesen'],
  summary: { en: 'read <article> shows an article; read alone opens the reading mode', de: 'read <artikel> zeigt einen Artikel; read allein öffnet den Lesemodus' },
  complete: (_args, ctx) => ctx.index.posts.map((p) => p.slug),
  run(args, ctx) {
    if (!args.length) {
      ctx.print(L(ctx, 'Opening the reading mode…', 'Öffne den Lesemodus …'), { style: 'dim' });
      ctx.navigate(readHome(ctx.lang));
      return;
    }
    const slug = args[0].replace(/\.md$/, '').replace(/^.*\//, '');
    const post = ctx.index.posts.find((p) => p.slug === slug);
    if (!post) {
      ctx.print(`read: ${L(ctx, 'article not found', 'Artikel nicht gefunden')}: ${slug.slice(0, 80)}`, { style: 'error' });
      ctx.print(L(ctx, 'Available articles:', 'Verfügbare Artikel:'), { style: 'dim' });
      for (const p of ctx.index.posts) ctx.printCommand(p.slug, `read ${p.slug}`);
      return;
    }
    if (post.lang && post.lang !== ctx.lang) {
      ctx.print(
        L(ctx, `This article is only available in ${post.lang === 'de' ? 'German' : 'English'}:`, `Dieser Artikel ist nur auf ${post.lang === 'en' ? 'Englisch' : 'Deutsch'} verfügbar:`),
        { style: 'notice' },
      );
      ctx.printLink(post.title, post.url);
      return;
    }
    ctx.print(post.title, { style: 'heading' });
    ctx.print(`${post.date} · ${post.tags.join(', ')}`, { style: 'dim' });
    ctx.print(post.body, { style: 'file' });
    ctx.printLink(more(ctx), post.url);
    ctx.printSuggestions(['blog', 'projects', 'cv', 'contact']);
  },
};

export const cv: Command = {
  name: 'cv',
  aliases: ['resume', 'lebenslauf'],
  summary: { en: 'My CV', de: 'Mein Lebenslauf' },
  run(_args, ctx) {
    for (const s of ctx.index.cv.sections) {
      ctx.print(s.title, { style: 'heading' });
      for (const i of s.items) {
        ctx.print(i.title, { style: 'accent' });
        const meta = [i.org, i.period].filter(Boolean).join(' · ');
        if (meta) ctx.print(meta, { style: 'dim' });
        if (i.text) ctx.print(i.text);
      }
    }
    ctx.printLink(L(ctx, '→ full CV in reading mode', '→ ganzer Lebenslauf im Lesemodus'), ctx.index.cv.url);
    if (ctx.index.cv.pdf) ctx.printLink(L(ctx, '↓ download PDF', '↓ PDF herunterladen'), ctx.index.cv.pdf);
    ctx.printSuggestions(['projects', 'contact', 'journey', 'blog']);
  },
};

export const journey: Command = {
  name: 'journey',
  aliases: ['timeline', 'chronik'],
  summary: { en: 'How I got here, as a timeline', de: 'Mein Weg als Zeitleiste' },
  run(_args, ctx) {
    for (const j of ctx.index.journey) {
      ctx.print(`${j.date}  ${j.title}`, { style: 'heading' });
      ctx.print(j.text);
      if (j.url) ctx.printLink(more(ctx), j.url);
    }
    ctx.printLink(L(ctx, '→ timeline in reading mode', '→ Zeitleiste im Lesemodus'), `${readHome(ctx.lang)}journey/`);
    ctx.printSuggestions(['cv', 'projects', 'contact']);
  },
};

export const contact: Command = {
  name: 'contact',
  aliases: ['kontakt'],
  summary: { en: 'How to reach me', de: 'So erreichst du mich' },
  run(_args, ctx) {
    const s = ctx.index.site;
    for (const c of [...s.contact, ...s.social]) ctx.printLink(`${c.label}: ${c.href.replace(/^mailto:/, '')}`, c.href);
    ctx.printSuggestions(['cv', 'projects', 'blog']);
  },
};

export const imprint: Command = {
  name: 'imprint',
  aliases: ['impressum'],
  summary: { en: 'Legal notice (German)', de: 'Impressum' },
  run(_args, ctx) {
    ctx.printLink(L(ctx, 'Imprint (Impressum, German)', 'Impressum'), ctx.index.pages.imprint.url);
  },
};

export const privacy: Command = {
  name: 'privacy',
  aliases: ['datenschutz'],
  summary: { en: 'Privacy policy (German)', de: 'Datenschutzerklärung' },
  run(_args, ctx) {
    ctx.printLink(L(ctx, 'Privacy policy (Datenschutz, German)', 'Datenschutzerklärung'), ctx.index.pages.privacy.url);
  },
};

const comingSoon = (name: string, en: string, de: string): Command => ({
  name,
  summary: { en, de },
  run(_args, ctx) {
    ctx.print(
      L(ctx, `${name}: coming soon. This part of dreier.world is still being built.`, `${name}: coming soon – dieser Teil von dreier.world entsteht gerade.`),
      { style: 'notice' },
    );
    ctx.printLink(L(ctx, 'Meanwhile: the reading mode', 'Solange: der Lesemodus'), readHome(ctx.lang));
  },
});

export const desktop = comingSoon('desktop', 'A desktop to click around (coming soon)', 'Ein Desktop zum Klicken (bald)');
export const play = comingSoon('play', 'A small game world (coming soon)', 'Eine kleine Spielwelt (bald)');
