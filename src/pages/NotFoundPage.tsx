import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Card, Eyebrow, PageTitle } from '@/components/workbench/WorkbenchStyles';
import { Button } from '@/components/common/Button';

export const NotFoundPage: React.FC = () => {
  const navigate = useNavigate();
  return (
    <Card style={{ maxWidth: '520px', margin: '3rem auto', textAlign: 'center', alignItems: 'center' }}>
      <Eyebrow>404 · Route Not Found</Eyebrow>
      <PageTitle>Module Outside Workbench</PageTitle>
      <p style={{ fontSize: '0.9rem', opacity: 0.8 }}>
        The requested route does not exist in StackTrek v2.3. Use ⌘K or return to the workbench
        home.
      </p>
      <Button onClick={() => navigate('/')}>
        <ArrowLeft size={14} /> Return to Workbench
      </Button>
    </Card>
  );
};
