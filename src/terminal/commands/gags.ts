import type { Command, TerminalContext } from '../types';
import { HINTS } from '../hints';
import { readHome } from '../i18n';

const L = (ctx: TerminalContext, en: string, de: string) => (ctx.lang === 'de' ? de : en);
const isRmRfRoot = (args: string[]) => args.some((a) => /^-[a-z]*r[a-z]*f|^-[a-z]*f[a-z]*r/i.test(a)) && args.some((a) => a === '/' || a === '/*' || a === '~');

export const sudo: Command = {
  name: 'sudo',
  hidden: true,
  summary: { en: 'Become root. Allegedly.', de: 'Root werden. Angeblich.' },
  run(args, ctx) {
    if (args[0] === 'rm' && isRmRfRoot(args.slice(1))) {
      ctx.print(L(ctx, 'Nice try. Even root cannot delete a website that lives in your browser cache.', 'Netter Versuch. Selbst root kann keine Website löschen, die in deinem Browser-Cache wohnt.'));
      return;
    }
    ctx.print(L(ctx, '[sudo] password for guest: ********', '[sudo] Passwort für guest: ********'), { style: 'dim' });
    ctx.print(L(ctx, 'guest is not in the sudoers file. This incident will be reported… to nobody. 🙂', 'guest steht nicht in der sudoers-Datei. Dieser Vorfall wird gemeldet … an niemanden. 🙂'));
  },
};

export const rm: Command = {
  name: 'rm',
  hidden: true,
  summary: { en: 'Delete files (read-only here)', de: 'Dateien löschen (hier schreibgeschützt)' },
  run(args, ctx) {
    if (isRmRfRoot(args)) {
      ctx.print(L(ctx, 'Deleting / … 3% … 41% … 99% …', 'Lösche / … 3 % … 41 % … 99 % …'), { style: 'dim' });
      ctx.print(L(ctx, 'Just kidding. Everything is still here. Try ls.', 'Nur Spaß. Alles noch da. Probier ls.'));
      ctx.printSuggestions(['ls', 'help']);
      return;
    }
    ctx.print(L(ctx, 'rm: this file system is read-only. Your files are safe with me.', 'rm: dieses Dateisystem ist schreibgeschützt. Deine Dateien sind bei mir sicher.'));
  },
};

export const exit: Command = {
  name: 'exit',
  aliases: ['logout', 'quit', ':q'],
  hidden: true,
  summary: { en: 'Leave the terminal (or try to)', de: 'Das Terminal verlassen (oder es versuchen)' },
  run(_args, ctx) {
    ctx.print(L(ctx, 'There is no escape… except the reading mode, of course:', 'Es gibt kein Entkommen … außer dem Lesemodus natürlich:'));
    ctx.printLink(L(ctx, 'Reading mode', 'Lesemodus'), readHome(ctx.lang));
  },
};

export const vim: Command = {
  name: 'vim',
  aliases: ['vi', 'nvim', 'nano', 'emacs'],
  hidden: true,
  summary: { en: 'Open an editor. Good luck getting out.', de: 'Öffnet einen Editor. Viel Glück beim Rauskommen.' },
  run(args, ctx) {
    ctx.print(L(ctx, 'Starting editor… you have been in vim for 3 years now.', 'Starte Editor … du bist jetzt seit 3 Jahren in vim.'), { style: 'dim' });
    ctx.print(L(ctx, 'Relax: type :q! — or anything else. You are already out. Files here are read-only anyway.', 'Keine Sorge: :q! — oder irgendwas. Du bist schon draußen. Die Dateien hier sind eh schreibgeschützt.'));
    if (args[0]) ctx.printCommand(`cat ${args[0]}`, `cat ${args[0]}`);
  },
};

export const echo: Command = {
  name: 'echo',
  hidden: true,
  summary: { en: 'Print text', de: 'Gibt Text aus' },
  run(args, ctx) {
    ctx.print(args.join(' ').slice(0, 2000));
  },
};

let hintIndex = 0;
export const hint: Command = {
  name: 'hint',
  aliases: ['tipp', 'tip'],
  summary: { en: 'Get a tip', de: 'Gibt einen Tipp' },
  run(_args, ctx) {
    const list = HINTS[ctx.lang];
    ctx.print(list[hintIndex++ % list.length], { style: 'hint' });
  },
};
