import React from 'react';
import { InlineMath } from 'react-katex';

// Lightweight mixed prose/math renderer for authored question text.
// Authors can wrap inline LaTeX in $...$ without changing the editor model.
export function FormulaText({ children }) {
  const value = String(children ?? '');
  const parts = value.split(/(\$\$[^$]+\$\$|\$[^$]+\$|\\\([^)]*\\\))/g);

  return <>{parts.map((part, index) => {
    if (part.startsWith('$$') && part.endsWith('$$') && part.length > 4) {
      return <InlineMath key={index} math={part.slice(2, -2)} />;
    }
    if (part.startsWith('$') && part.endsWith('$') && part.length > 2) {
      return <InlineMath key={index} math={part.slice(1, -1)} />;
    }
    if (part.startsWith('\\(') && part.endsWith('\\)') && part.length > 4) {
      return <InlineMath key={index} math={part.slice(2, -2)} />;
    }
    return <React.Fragment key={index}>{part}</React.Fragment>;
  })}</>;
}
