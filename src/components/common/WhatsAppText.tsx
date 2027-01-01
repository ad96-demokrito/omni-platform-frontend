import React from 'react';

/** Code, link, variable, or a *bold*, _italic_ or ~struck~ part that does not start or end inside a word. */
const TOKEN = /```([\s\S]+?)```|(https?:\/\/\S+)|(\{\{[^{}]+\}\})|(^|[^\w])([*_~])(?=\S)([^\n]*?\S)\5(?!\w)/gm;
const STYLE_TAGS = { '*': 'strong', _: 'em', '~': 'del' } as const;

function render(text: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  let end = 0;
  for (const match of text.matchAll(TOKEN)) {
    const [whole, code, link, variable, before, mark, styled] = match;
    const key = match.index;
    nodes.push(text.slice(end, key), before);
    if (code) nodes.push(<code key={key} className="font-mono text-[0.95em]">{code}</code>);
    else if (link) nodes.push(<span key={key} className="text-[#027eb5] break-all">{link}</span>);
    else if (variable) nodes.push(<mark key={key} className="rounded bg-amber-100 px-0.5 text-amber-900">{variable}</mark>);
    else nodes.push(React.createElement(STYLE_TAGS[mark as keyof typeof STYLE_TAGS], { key }, render(styled)));
    end = key + whole.length;
  }
  nodes.push(text.slice(end));
  return nodes;
}

/** Text with WhatsApp's own formatting. Variables that have no value yet are highlighted. */
export const WhatsAppText: React.FC<{ text: string }> = ({ text }) => <>{render(text)}</>;
