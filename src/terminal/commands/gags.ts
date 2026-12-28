import type { Command, TerminalContext } from '../types';
import { HINTS } from '../hints';
import { readHome } from '../i18n';
import { cat, cd, clear, commandComplete, help, ls, pathComplete, pwd } from './core';

const L = (ctx: TerminalContext, en: string, de: string) => (ctx.lang === 'de' ? de : en);
const isRmRfRoot = (args: string[]) => args.some((a) => /^-[a-z]*r[a-z]*f|^-[a-z]*f[a-z]*r/i.test(a)) && args.some((a) => a === '/' || a === '/*' || a === '~');

/* The Oh My Zsh git plugin, as a joke on the site's (imaginary) repository. */
export const git: Command = {
  name: 'git',
  hidden: true,
  usage: 'git status|pull|push|log',
  summary: { en: 'A tiny git, for the git plugin aliases', de: 'Ein winziges git, für die Aliase des git-Plugins' },
  complete: () => ['status', 'pull', 'push', 'log'],
  run(args, ctx) {
    switch (args[0]) {
      case 'status':
        ctx.print('On branch main');
        ctx.print("Your branch is up to date with 'origin/main'.");
        ctx.print('');
        ctx.print(L(ctx, 'nothing to commit, working tree clean (it is a website)', 'nothing to commit, working tree clean (es ist eine Website)'));
        return;
      case 'pull':
        ctx.print('Already up to date.');
        return;
      case 'push':
        ctx.print(L(ctx, 'remote: Permission denied to guest. Nice try.', 'remote: Permission denied to guest. Netter Versuch.'), { style: 'error' });
        return 1;
      case 'log':
        ctx.print('commit 1a2b3c4 (HEAD -> main, origin/main)', { style: 'accent' });
        ctx.print('Author: Thorben');
        ctx.print('');
        ctx.print(L(ctx, '    Make the website a terminal', '    Die Website wird ein Terminal'));
        return;
      default:
        ctx.print(L(ctx, 'usage: git status | pull | push | log', 'Aufruf: git status | pull | push | log'), { style: 'dim' });
        return args.length ? 1 : 0;
    }
  },
};

export const sudo: Command = {
  name: 'sudo',
  hidden: true,
  summary: { en: 'Become root. Allegedly.', de: 'Root werden. Angeblich.' },
  // Like zsh: a command first, then that command's own arguments.
  complete(args, ctx) {
    if (args.length <= 1) return commandComplete(args, ctx);
    const name = args[0].toLowerCase();
    const cmd = ctx.commands().find((c) => c.name === name || c.aliases?.includes(name));
    return cmd?.complete?.(args.slice(1), ctx) ?? [];
  },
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
  complete: pathComplete(),
  run(args, ctx) {
    if (isRmRfRoot(args)) {
      ctx.print(L(ctx, 'Deleting / … 3% … 41% … 99% …', 'Lösche / … 3 % … 41 % … 99 % …'), { style: 'dim' });
      ctx.print(L(ctx, 'Just kidding. Everything is still here. Try ls.', 'Nur Spaß. Alles noch da. Probier ls.'));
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
  complete: pathComplete(),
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

export const seq: Command = {
  name: 'seq',
  hidden: true,
  usage: 'seq [first] last',
  summary: { en: 'Print a sequence of numbers', de: 'Gibt eine Zahlenfolge aus' },
  run(args, ctx) {
    const nums = args.map(Number).filter((n) => Number.isFinite(n));
    const [from, to] = nums.length > 1 ? nums : [1, nums[0] ?? 10];
    if (to - from > 10_000) return 1;
    for (let i = from; i <= to; i++) ctx.print(String(i));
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

/* PowerShell and cmd habits: a wink, then the zsh equivalent runs. */
const ps = (name: string, aliases: string[], target: Command, zsh: string, opts: { after?: boolean } = {}): Command => ({
  name,
  aliases,
  hidden: true,
  summary: { en: `PowerShell/cmd habit, runs ${zsh}`, de: `PowerShell-/cmd-Gewohnheit, startet ${zsh}` },
  complete: target.complete,
  options: target.options,
  async run(args, ctx) {
    const joke = L(ctx, `PowerShell detected. Cute. This is zsh, so I ran: ${zsh}`, `PowerShell erkannt. Süß. Das hier ist zsh, also lief: ${zsh}`);
    if (!opts.after) ctx.print(joke, { style: 'dim' });
    const code = await target.run(args, ctx);
    if (opts.after) ctx.print(L(ctx, `cls? Old habits. This is zsh: clear or Ctrl+L.`, `cls? Alte Gewohnheit. Das hier ist zsh: clear oder Strg+L.`), { style: 'dim' });
    return code;
  },
});

export const powershell: Command[] = [
  ps('get-childitem', ['gci', 'dir'], ls, 'ls'),
  ps('get-content', ['gc'], cat, 'cat'),
  ps('set-location', ['sl'], cd, 'cd'),
  ps('get-location', ['gl'], pwd, 'pwd'),
  ps('get-help', [], help, 'help'),
  ps('cls', ['clear-host'], clear, 'clear', { after: true }),
  {
    name: 'cd..',
    hidden: true,
    summary: { en: 'cmd habit, runs cd ..', de: 'cmd-Gewohnheit, startet cd ..' },
    run(_args, ctx) {
      ctx.print(L(ctx, 'cd.. works in cmd. Here it is cd .. (with a space), but I know what you meant.', 'cd.. geht in cmd. Hier heißt es cd .. (mit Leerzeichen), aber ich weiß, was du meinst.'), { style: 'dim' });
      return cd.run(['..'], ctx);
    },
  },
  {
    name: 'ipconfig',
    hidden: true,
    summary: { en: 'Network settings (Windows habit)', de: 'Netzwerkeinstellungen (Windows-Gewohnheit)' },
    run(_args, ctx) {
      ctx.print(L(ctx, 'zsh would say ifconfig. Either way: 127.0.0.1, there is no place like home.', 'zsh würde ifconfig sagen. So oder so: 127.0.0.1, there is no place like home.'));
    },
  },
  {
    name: 'powershell',
    aliases: ['pwsh', 'cmd', 'cmd.exe'],
    hidden: true,
    summary: { en: 'Switch shells (not really)', de: 'Shell wechseln (nicht wirklich)' },
    run(_args, ctx) {
      ctx.print(L(ctx, 'Nice try. This terminal speaks zsh. Get-ChildItem and cls still work, out of kindness.', 'Netter Versuch. Dieses Terminal spricht zsh. Get-ChildItem und cls gehen trotzdem, aus Freundlichkeit.'));
    },
  },
];
