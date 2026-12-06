/** A small note for whoever opens devtools. Printed once per page load. */
let printed = false;

export const printConsoleNote = () => {
  if (printed) return;
  printed = true;
  const ridge = [
    '                 /\\',
    '        /\\      /  \\    /\\',
    '       /  \\  /\\/    \\  /  \\/\\',
    '  ____/    \\/        \\/      \\____',
  ].join('\n');
  const mono = 'font-family: "IBM Plex Mono", Menlo, monospace; color: #8A8A88;';
  const body = 'font-family: "IBM Plex Mono", Menlo, monospace; font-size: 11px; color: #A6A19C; line-height: 1.6;';
  console.log(`%c${ridge}`, mono);
  console.log(
    '%cseed 8888 · ridged multifractal\n' +
      'press r (or click the frame) for a new range · ?season=spring|summer|autumn|winter\n' +
      'psst: type “sanah” anywhere on the page\n\n' +
      'say hi → contact.angadsankhla@gmail.com',
    body
  );
};
