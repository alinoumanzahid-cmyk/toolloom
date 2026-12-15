import { describe, it, expect } from 'vitest';
import { PDFDocument } from 'pdf-lib';
import { checkPdfFile, copyPagesToNew, loadPdf, mergePdfs } from '@/lib/pdf/edit';

/** A PDF whose page i (1-based) is 100 + i points wide, so pages can be told apart. */
async function sample(pages: number): Promise<Uint8Array> {
  const d = await PDFDocument.create();
  for (let i = 1; i <= pages; i++) d.addPage([100 + i, 200]);
  return d.save();
}
const widths = async (bytes: Uint8Array) => (await PDFDocument.load(bytes)).getPages().map((p) => p.getWidth());

// A one page PDF made with an independent tool (pypdf) and locked with a password.
const ENCRYPTED = Uint8Array.from(atob('JVBERi0xLjMKJeLjz9MKMSAwIG9iago8PAovUHJvZHVjZXIgPDM2ZjgzZDNlYWU+Cj4+CmVuZG9iagoyIDAgb2JqCjw8Ci9UeXBlIC9QYWdlcwovQ291bnQgMQovS2lkcyBbIDQgMCBSIF0KPj4KZW5kb2JqCjMgMCBvYmoKPDwKL1R5cGUgL0NhdGFsb2cKL1BhZ2VzIDIgMCBSCj4+CmVuZG9iago0IDAgb2JqCjw8Ci9UeXBlIC9QYWdlCi9SZXNvdXJjZXMgPDwKPj4KL01lZGlhQm94IFsgMC4wIDAuMCAxMDAgMTAwIF0KL1BhcmVudCAyIDAgUgo+PgplbmRvYmoKNSAwIG9iago8PAovViAyCi9SIDMKL0xlbmd0aCAxMjgKL1AgNDI5NDk2NzI5MgovRmlsdGVyIC9TdGFuZGFyZAovTyA8MGU1MjI5MjVhM2U0ZTg3NGMzY2ZhY2JlZjUxMWE3M2FjNGVjMmJkODY1ZGNkM2Q0NjI3NjE0OTE3YWJmZDdlND4KL1UgPDEyYTQ1NjNmOTFkZmZhYzlmYjc5OTRkYTEzMTRlNWY1MjhiZjRlNWU0ZTc1OGE0MTY0MDA0ZTU2ZmZmYTAxMDg+Cj4+CmVuZG9iagp4cmVmCjAgNgowMDAwMDAwMDAwIDY1NTM1IGYgCjAwMDAwMDAwMTUgMDAwMDAgbiAKMDAwMDAwMDA1OSAwMDAwMCBuIAowMDAwMDAwMTE4IDAwMDAwIG4gCjAwMDAwMDAxNjcgMDAwMDAgbiAKMDAwMDAwMDI2MSAwMDAwMCBuIAp0cmFpbGVyCjw8Ci9TaXplIDYKL1Jvb3QgMyAwIFIKL0luZm8gMSAwIFIKL0lEIFsgPGQzNGZhYTcyYjMzODk5MDQ5OTNjZDViYmIxOTIxNTc1PiA8ZDM0ZmFhNzJiMzM4OTkwNDk5M2NkNWJiYjE5MjE1NzU+IF0KL0VuY3J5cHQgNSAwIFIKPj4Kc3RhcnR4cmVmCjQ3NgolJUVPRgo='), (c) => c.charCodeAt(0));

describe('pdf editing', () => {
  it('merges in order', async () => {
    const a = await loadPdf(await sample(3), 'a.pdf');
    const b = await loadPdf(await sample(2), 'b.pdf');
    expect(await widths(await mergePdfs([a, b]))).toEqual([101, 102, 103, 101, 102]);
    expect(await widths(await mergePdfs([b, a]))).toEqual([101, 102, 101, 102, 103]);
  });
  it('extracts pages in the typed order, including repeats', async () => {
    const d = await loadPdf(await sample(5), 'x.pdf');
    expect(await widths(await copyPagesToNew(d, [3, 1, 3]))).toEqual([103, 101, 103]);
  });
  it('splits into separate documents', async () => {
    const d = await loadPdf(await sample(5), 'x.pdf');
    const parts = await Promise.all([[1, 2], [3, 4, 5]].map((g) => copyPagesToNew(d, g)));
    expect((await Promise.all(parts.map(widths))).map((w) => w.length)).toEqual([2, 3]);
  });
  it('sets our producer name', async () => {
    const out = await PDFDocument.load(await mergePdfs([await loadPdf(await sample(1), 'a.pdf')]), { updateMetadata: false });
    expect(out.getProducer()).toBe('ToolLoom');
  });
  it('gives friendly errors for non-PDF and damaged files', async () => {
    await expect(loadPdf(new TextEncoder().encode('hello world'), 'n.pdf')).rejects.toThrow('does not look like a PDF');
    await expect(loadPdf(new TextEncoder().encode('%PDF-1.4 garbage'), 'bad.pdf')).rejects.toThrow('could not be read');
  });
  it('explains that password protected PDFs cannot be used', async () => {
    await expect(loadPdf(ENCRYPTED, 'locked.pdf')).rejects.toThrow('password protected');
  });
  it('checks files before reading them', () => {
    expect(checkPdfFile({ name: 'a.pdf', type: 'application/pdf', size: 10 })).toBeNull();
    expect(checkPdfFile({ name: 'a.PDF', type: '', size: 10 })).toBeNull();
    expect(checkPdfFile({ name: 'a.txt', type: 'text/plain', size: 10 })).toContain('not a PDF');
    expect(checkPdfFile({ name: 'a.pdf', type: 'application/pdf', size: 0 })).toContain('empty');
    expect(checkPdfFile({ name: 'a.pdf', type: 'application/pdf', size: 60 * 1024 * 1024 })).toContain('50 MB');
  });
});
