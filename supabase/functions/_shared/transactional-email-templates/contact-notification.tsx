import * as React from 'npm:react@18.3.1';
import { Body, Container, Head, Heading, Html, Preview, Text } from 'npm:@react-email/components@0.0.22';
import type { TemplateEntry } from './registry.ts';

interface Props { name?: string; email?: string; subject?: string; message?: string; submissionId?: string }
const ContactEmail = ({ name, email, subject, message, submissionId }: Props) => (
  <Html lang="hr"><Head /><Preview>Novi kontaktni upit — ZB rezervacije</Preview>
    <Body style={{ backgroundColor: '#ffffff', fontFamily: 'Arial, sans-serif' }}>
      <Container style={{ padding: '24px', maxWidth: '600px' }}>
        <Text style={{ color: '#2db5a5', fontWeight: 'bold' }}>ZB rezervacije</Text>
        <Heading style={{ color: '#1e2533' }}>Novi kontaktni upit</Heading>
        <Text><strong>Ime:</strong> {name}</Text><Text><strong>E-pošta:</strong> {email}</Text>
        <Text><strong>Tema:</strong> {subject}</Text>
        <Text style={{ whiteSpace: 'pre-wrap', lineHeight: '1.6' }}>{message}</Text>
        <Text>Oznaka upita: {submissionId}</Text>
      </Container>
    </Body>
  </Html>
);
export const template = {
  component: ContactEmail,
  subject: 'Novi kontaktni upit — ZB rezervacije',
  displayName: 'Kontaktni upit',
  to: 'zdravko@zbconsulting.hr',
  previewData: { name: 'Ana', email: 'ana@example.com', subject: 'Upit o platformi', message: 'Želim informacije o korištenju platforme.' },
} satisfies TemplateEntry;