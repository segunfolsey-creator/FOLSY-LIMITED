'use client';

import { useState } from 'react';
import Link from 'next/link';
import { FileJson, Upload, CheckCircle2, XCircle, Info, Lightbulb, Copy, AlertCircle } from 'lucide-react';
import { PageHeader, Panel } from '../ui';

export default function BulkImportPage() {
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState('');
  const [step, setStep] = useState<'input' | 'preview' | 'result'>('input');
  const [jsonData, setJsonData] = useState('');

  const simpleExample = `[
  {
    "name": "Classic White T-Shirt",
    "description": "Premium cotton t-shirt",
    "brand": "FOLSY",
    "categorySlug": "mens-tops",
    "price": 15000,
    "variants": [
      {
        "sku": "WHT-M-001",
        "size": "M",
        "color": "White",
        "colorHex": "#FFFFFF",
        "stock": 100
      }
    ]
  }
]`;

  const fullExample = `[
  {
    "name": "Classic White T-Shirt",
    "description": "Premium cotton t-shirt with a classic fit. Perfect for everyday wear.",
    "brand": "FOLSY",
    "categorySlug": "mens-tops",
    "price": 15000,
    "compareAtPrice": 20000,
    "images": [
      {
        "url": "https://res.cloudinary.com/xdh8obr8/image/upload/v1234/shirt.jpg",
        "alt": "White T-Shirt Front"
      }
    ],
    "details": [
      "100% Cotton",
      "Machine washable",
      "Classic fit",
      "Breathable fabric"
    ],
    "tags": ["basic", "casual", "cotton"],
    "variants": [
      {
        "sku": "WHT-TS-S",
        "size": "S",
        "color": "White",
        "colorHex": "#FFFFFF",
        "stock": 50
      },
      {
        "sku": "WHT-TS-M",
        "size": "M",
        "color": "White",
        "colorHex": "#FFFFFF",
        "stock": 100
      },
      {
        "sku": "WHT-TS-L",
        "size": "L",
        "color": "White",
        "colorHex": "#FFFFFF",
        "stock": 75
      }
    ]
  },
  {
    "name": "Black Slim Jeans",
    "description": "Modern slim fit denim jeans",
    "brand": "FOLSY",
    "categorySlug": "mens-bottoms",
    "price": 35000,
    "variants": [
      {
        "sku": "BLK-JN-32",
        "size": "32",
        "color": "Black",
        "colorHex": "#000000",
        "stock": 50
      }
    ]
  }
]`;

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setImporting(true);
    setError('');
    setResult(null);

    const formData = new FormData(e.currentTarget);
    const data = formData.get('jsonData') as string;

    try {
      const products = JSON.parse(data);

      // Validate it's an array
      if (!Array.isArray(products)) {
        throw new Error('JSON must be an array of products. Wrap your product(s) in [ ]');
      }

      if (products.length === 0) {
        throw new Error('No products found in the array');
      }

      const response = await fetch('/api/admin/bulk-products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(products),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to import products');
      }

      setResult(result);
      setStep('result');
    } catch (err) {
      if (err instanceof SyntaxError) {
        setError('Invalid JSON format. Check for missing commas, brackets, or quotes.');
      } else {
        setError(err instanceof Error ? err.message : 'Unknown error occurred');
      }
    } finally {
      setImporting(false);
    }
  }

  function copyExample(example: string) {
    navigator.clipboard.writeText(example);
    alert('Example copied to clipboard!');
  }

  function validateJSON(value: string) {
    try {
      if (!value.trim()) return;
      const parsed = JSON.parse(value);
      if (!Array.isArray(parsed)) {
        setError('⚠️ JSON must be an array. Wrap your products in [ ]');
      } else {
        setError('');
      }
    } catch (err) {
      setError('⚠️ Invalid JSON syntax');
    }
  }

  return (
    <div>
      <PageHeader title="Bulk Product Import">
        <Link
          href="/admin/products"
          className="rounded-sm border border-line px-4 py-2 text-sm font-semibold hover:bg-mist"
        >
          Back to Products
        </Link>
      </PageHeader>

      {/* Progress Steps */}
      <div className="mb-6 flex items-center justify-center gap-4">
        <div className={`flex items-center gap-2 ${step === 'input' ? 'text-adire font-semibold' : 'text-ink-soft'}`}>
          <div className={`flex h-8 w-8 items-center justify-center rounded-full ${step === 'input' ? 'bg-adire text-white' : 'bg-mist text-ink-soft'}`}>1</div>
          <span className="text-sm">Paste Data</span>
        </div>
        <div className="h-px w-12 bg-line" />
        <div className={`flex items-center gap-2 ${step === 'result' ? 'text-ok font-semibold' : 'text-ink-soft'}`}>
          <div className={`flex h-8 w-8 items-center justify-center rounded-full ${step === 'result' ? 'bg-ok text-white' : 'bg-mist text-ink-soft'}`}>2</div>
          <span className="text-sm">Import</span>
        </div>
      </div>

      {/* Quick Start Guide */}
      <div className="mb-6 rounded-lg border-2 border-adire/20 bg-adire/5 p-4">
        <div className="flex items-start gap-3">
          <Lightbulb className="h-5 w-5 shrink-0 text-adire" />
          <div className="flex-1">
            <h3 className="mb-2 font-semibold text-adire">Quick Start - Import in 3 Steps:</h3>
            <ol className="space-y-1 text-sm text-ink">
              <li><strong>1.</strong> Click "Copy Simple Example" below</li>
              <li><strong>2.</strong> Paste in the text area</li>
              <li><strong>3.</strong> Click "Import Products" - Done!</li>
            </ol>
            <p className="mt-2 text-xs text-ink-soft">
              You can edit the example to match your products before importing.
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        {/* Import Form */}
        <div className="space-y-6">
          <Panel>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <label htmlFor="jsonData" className="flex items-center gap-2 text-sm font-semibold">
                    <FileJson className="h-4 w-4" />
                    Your Product Data (JSON Format)
                  </label>
                  <span className="text-xs text-ink-soft">
                    {jsonData ? `${JSON.parse(jsonData).length || 0} products` : '0 products'}
                  </span>
                </div>
                <textarea
                  id="jsonData"
                  name="jsonData"
                  rows={18}
                  className="field w-full font-mono text-xs"
                  placeholder='Paste your JSON here, or click "Copy Simple Example" to get started...'
                  value={jsonData}
                  onChange={(e) => {
                    setJsonData(e.target.value);
                    validateJSON(e.target.value);
                  }}
                  required
                />
                {error && (
                  <div className="mt-2 flex items-start gap-2 rounded-sm bg-sale/10 p-2 text-sm text-sale">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}
              </div>

              {result && (
                <div
                  className={`rounded-sm p-4 ${
                    result.failed === 0 ? 'bg-ok/10' : 'bg-adire/10'
                  }`}
                >
                  <div className="flex items-start gap-2">
                    {result.failed === 0 ? (
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-ok" />
                    ) : (
                      <Info className="h-5 w-5 shrink-0 text-adire" />
                    )}
                    <div className="flex-1">
                      <p className={`font-semibold ${result.failed === 0 ? 'text-ok' : 'text-adire'}`}>
                        ✓ {result.created} products created successfully!
                      </p>
                      {result.failed > 0 && (
                        <details className="mt-2">
                          <summary className="cursor-pointer text-sm font-semibold text-ink hover:underline">
                            {result.failed} products failed (click to see why)
                          </summary>
                          <ul className="mt-2 space-y-1 border-t border-current/20 pt-2 text-xs">
                            {result.results.errors.map((err: any, i: number) => (
                              <li key={i} className="flex gap-2">
                                <XCircle className="h-3 w-3 shrink-0" />
                                <span>
                                  <strong>{err.product}:</strong> {err.error}
                                </span>
                              </li>
                            ))}
                          </ul>
                        </details>
                      )}
                      <Link
                        href="/admin/products"
                        className="mt-3 inline-block rounded-sm bg-ink px-3 py-1.5 text-sm font-semibold text-paper hover:bg-night"
                      >
                        View Products →
                      </Link>
                    </div>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={importing || !!error}
                className="flex w-full items-center justify-center gap-2 rounded-sm bg-ink px-4 py-3 font-semibold text-paper hover:bg-night disabled:opacity-50"
              >
                {importing ? (
                  <>
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-paper border-t-transparent" />
                    Importing...
                  </>
                ) : (
                  <>
                    <Upload className="h-4 w-4" />
                    Import Products
                  </>
                )}
              </button>
            </form>
          </Panel>
        </div>

        {/* Examples & Help */}
        <div className="space-y-6">
          {/* Simple Example */}
          <Panel title="📝 Simple Example (Start Here!)">
            <p className="mb-3 text-sm text-ink-soft">
              Minimal product with just the required fields:
            </p>
            <button
              type="button"
              onClick={() => copyExample(simpleExample)}
              className="mb-2 flex w-full items-center justify-center gap-2 rounded-sm bg-ok px-3 py-2 text-sm font-semibold text-white hover:bg-ok/90"
            >
              <Copy className="h-4 w-4" />
              Copy Simple Example
            </button>
            <pre className="overflow-x-auto rounded-sm bg-night p-3 text-xs text-white">
              {simpleExample}
            </pre>
          </Panel>

          {/* Full Example */}
          <Panel title="📋 Full Example (With All Options)">
            <p className="mb-3 text-sm text-ink-soft">
              Complete product with images, details, and multiple variants:
            </p>
            <button
              type="button"
              onClick={() => copyExample(fullExample)}
              className="mb-2 flex w-full items-center justify-center gap-2 rounded-sm bg-adire px-3 py-2 text-sm font-semibold text-white hover:bg-adire/90"
            >
              <Copy className="h-4 w-4" />
              Copy Full Example
            </button>
            <pre className="max-h-64 overflow-auto rounded-sm bg-night p-3 text-xs text-white">
              {fullExample}
            </pre>
          </Panel>

          {/* Quick Reference */}
          <Panel title="📖 Quick Reference">
            <div className="space-y-3 text-sm">
              <div>
                <h3 className="mb-1 flex items-center gap-1 font-semibold">
                  <span className="text-sale">*</span> Required Fields:
                </h3>
                <ul className="ml-4 space-y-1 text-ink-soft">
                  <li>• <code className="rounded bg-mist px-1 text-xs">name</code> - Product name</li>
                  <li>• <code className="rounded bg-mist px-1 text-xs">price</code> - Price in kobo (₦150 = 15000)</li>
                  <li>• <code className="rounded bg-mist px-1 text-xs">categorySlug</code> - Category (see below)</li>
                  <li>• <code className="rounded bg-mist px-1 text-xs">variants</code> - At least 1 variant</li>
                </ul>
              </div>

              <div className="rounded-sm bg-danfo/10 p-3">
                <h3 className="mb-2 text-xs font-semibold text-night">💰 Price Format:</h3>
                <div className="space-y-1 text-xs text-ink-soft">
                  <div className="flex justify-between">
                    <span>₦150</span>
                    <span className="font-mono">15000</span>
                  </div>
                  <div className="flex justify-between">
                    <span>₦1,500</span>
                    <span className="font-mono">150000</span>
                  </div>
                  <div className="flex justify-between">
                    <span>₦15,000</span>
                    <span className="font-mono">1500000</span>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="mb-1 font-semibold">📁 Available Categories:</h3>
                <div className="grid grid-cols-2 gap-1 text-xs">
                  {['mens-tops', 'mens-bottoms', 'mens-jackets', 'womens-tops', 'womens-bottoms', 'womens-dresses', 'accessories'].map(cat => (
                    <code key={cat} className="rounded bg-mist px-1 py-0.5 text-xs">{cat}</code>
                  ))}
                </div>
              </div>

              <div className="rounded-sm border border-adire/20 bg-adire/5 p-3">
                <h3 className="mb-1 flex items-center gap-1 text-xs font-semibold text-adire">
                  <Lightbulb className="h-3 w-3" />
                  Pro Tips:
                </h3>
                <ul className="space-y-1 text-xs text-ink-soft">
                  <li>• Test with 1-2 products first</li>
                  <li>• Use unique SKUs for each variant</li>
                  <li>• Upload images to Cloudinary first</li>
                  <li>• Check JSON at jsonlint.com if errors</li>
                </ul>
              </div>
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}
