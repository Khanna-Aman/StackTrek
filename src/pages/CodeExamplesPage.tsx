import React, { useState } from 'react';
import {
  PageHeader,
  Eyebrow,
  PageTitle,
  PageSub,
  TabRow,
  TabBtn,
  Card,
  MonoTag,
} from '@/components/workbench/WorkbenchStyles';
import { CodeBlock } from '@/components/workbench/CodeBlock';
import { CODE_ATLAS, CodeLanguage } from '@/data/codeAtlas';

const LANGS: { id: CodeLanguage; label: string }[] = [
  { id: 'python', label: 'Python' },
  { id: 'typescript', label: 'TypeScript' },
  { id: 'cpp', label: 'C++' },
  { id: 'java', label: 'Java' },
];

export const CodeExamplesPage: React.FC = () => {
  const [selectedId, setSelectedId] = useState(CODE_ATLAS[0].id);
  const [lang, setLang] = useState<CodeLanguage>('python');

  const entry = CODE_ATLAS.find(e => e.id === selectedId) ?? CODE_ATLAS[0];

  return (
    <div>
      <PageHeader>
        <div>
          <Eyebrow>8 Data Structures × 4 Production Languages</Eyebrow>
          <PageTitle>Multi-Language Code Atlas</PageTitle>
          <PageSub>
            Idiomatic implementations across Python, TypeScript, C++, and Java with exact
            complexity notes.
          </PageSub>
        </div>
      </PageHeader>

      <TabRow role="tablist" aria-label="Select data structure implementation">
        {CODE_ATLAS.map(item => (
          <TabBtn
            key={item.id}
            type="button"
            role="tab"
            aria-selected={item.id === selectedId}
            $active={item.id === selectedId}
            onClick={() => setSelectedId(item.id)}
          >
            {item.name.split(' (')[0]}
          </TabBtn>
        ))}
      </TabRow>

      <Card>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '0.75rem', alignItems: 'center' }}>
          <div>
            <h2 style={{ fontSize: '1.12rem' }}>{entry.name}</h2>
            <p style={{ fontSize: '0.85rem', opacity: 0.82 }}>{entry.notes}</p>
          </div>
          <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
            <MonoTag $tone="emerald">{entry.timeSummary}</MonoTag>
            <MonoTag $tone="accent">Space: {entry.spaceSummary}</MonoTag>
          </div>
        </div>

        <TabRow role="tablist" aria-label="Select programming language" style={{ marginBottom: 0 }}>
          {LANGS.map(l => (
            <TabBtn
              key={l.id}
              type="button"
              role="tab"
              aria-selected={lang === l.id}
              $active={lang === l.id}
              onClick={() => setLang(l.id)}
            >
              {l.label}
            </TabBtn>
          ))}
        </TabRow>

        <CodeBlock
          title={entry.name}
          language={LANGS.find(l => l.id === lang)?.label ?? lang}
          code={entry.snippets[lang]}
        />
      </Card>
    </div>
  );
};
