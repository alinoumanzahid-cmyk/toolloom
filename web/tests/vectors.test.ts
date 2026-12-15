import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { formatBytes, savedPercent, outputName } from '@/lib/image/format';
import { convertNote, formatLabel } from '@/lib/image/convert';
import { applyPercent, percentChange, percentOf, whatPercent } from '@/lib/calc/percentage';
import { ageBetween, daysBetween, nextBirthday, parseDate, type YMD } from '@/lib/dates/age';
import { discount, findDiscountPercent } from '@/lib/finance/discount';
import { loan } from '@/lib/finance/loan';
import { countText } from '@/lib/text/count';
import { compressDims, compressLevel, type Level } from '@/lib/pdf/compress';
import { convertCurrency } from '@/lib/currency/rates';
import { bmi, bmiImperial } from '@/lib/calc/health';
import { compound } from '@/lib/finance/compound';
import { roas } from '@/lib/finance/roas';
import { salary, takeHome, type Period } from '@/lib/finance/salary';
import { rotatedSize, turn, type Rotation } from '@/lib/image/rotate';
import { bytesToBase64, base64Length } from '@/lib/image/base64';
import { rgbToHex, rgbToHsl } from '@/lib/image/color';
import { isHeic } from '@/lib/image/heic';
import { formatPdfDate, pageSizeName, pdfVersion, rotationAfter, watermarkOrigin, type Turn } from '@/lib/pdf/tools';
import { diffLines, findAndReplace, generateLorem, removeDuplicateLines, removeExtraSpaces, reverseText, sortLines, type LoremUnit, type ReverseMode, type SortBy } from '@/lib/text/tools';
import { amazonProfit, breakEven, ebayProfit, etsyProfit, roasBreakEven, shippingCost, shopifyProfit, splitTax, taxCalc, type AmazonInput, type EbayInput, type EtsyInput, type RoasBreakEvenInput, type ShippingInput, type ShopifyInput, type TaxMode } from '@/lib/finance/seller';
import { encodeBarcode, type BarcodeType } from '@/lib/barcode';
import { buildUtm, type UtmInput, type UtmOptions } from '@/lib/gen/utm';
import { signatureHtml, type SignatureFields } from '@/lib/gen/signature';
import { invoiceTotals, type InvoiceItem } from '@/lib/gen/invoice';
import { validateTarget } from '@/lib/shortener/validate';
import { hasExtension, outputName as videoOutputName } from '@/lib/video/names';
import { ffmpegArgs, inputName as ffmpegInputName, type FfmpegTarget } from '@/lib/video/ffmpeg';
import { frameTimes, gifSize } from '@/lib/video/to-gif';
import { parseJson, formatJson, type JsonFormatOptions } from '@/lib/dev/json';
import { decodeBase64, decodeUrl, encodeBase64, encodeUrl, type UrlScope } from '@/lib/dev/text-codec';
import { formatHtml } from '@/lib/dev/html';
import { minifyCss } from '@/lib/dev/css';
import { formatUuid, uuidFromBytes, validateRandom } from '@/lib/dev/ids';
import { pageFileName, renderSize } from '@/lib/pdf/render';
import { maskToAlpha } from '@/lib/image/background';
import { mergePlan, pagesAfterDelete, parseRanges, splitEvery } from '@/lib/pdf/ranges';
import { contrastRatio, qrModuleCount, type Ecc } from '@/lib/qr/qr';
import { cropRect } from '@/lib/image/crop';
import { layoutPdfPage, type Orientation, type PageSize } from '@/lib/pdf/pdf';
import { countdown } from '@/lib/dates/countdown';
import { convertZone } from '@/lib/dates/zone';
import { formatText, type FormatOptions } from '@/lib/text/format';
import { roi } from '@/lib/finance/roi';
import { fuelTrip } from '@/lib/units/fuel';
import { convertStorage, filesFit } from '@/lib/units/storage';
import { dateDifference } from '@/lib/dates/diff';
import { charStats, limitStatus } from '@/lib/text/chars';
import { priceFromMargin, priceFromMarkup, profit } from '@/lib/finance/profit';
import { convertUnit } from '@/lib/units/convert';
import { convertCase, type CaseMode } from '@/lib/text/case';
import { buildCharset, entropyBits, strengthLabel } from '@/lib/security/password';
import { computeDimensions, validateOutput, fitWithin } from '@/lib/image/resize-math';

type Case = { name: string; input: Record<string, unknown>; expected: Record<string, unknown> };
const load = (slug: string): Case[] =>
  JSON.parse(readFileSync(fileURLToPath(new URL(`../../tools-spec/vectors/${slug}.json`, import.meta.url)), 'utf8')).cases;

const D = (s: unknown): YMD => parseDate(s as string)!;

function run(c: Case) {
  const i = c.input as {
    fn: string; bytes: number; original: never; compressed: number; name: string; mime: string;
    suffix: string; box: never; width: number; height: number;
  };
  switch (i.fn) {
    case 'formatBytes': return { text: formatBytes(i.bytes) };
    case 'savedPercent': return { percent: savedPercent(i.original as number, i.compressed) };
    case 'outputName': return { text: outputName(i.name, i.mime, i.suffix) };
    case 'computeDimensions': return computeDimensions(c.input as unknown as Parameters<typeof computeDimensions>[0]);
    case 'fitWithin': return fitWithin(i.original, i.box);
    case 'convertNote': return { text: convertNote(c.input.from as string, c.input.to as string) };
    case 'formatLabel': return { text: formatLabel(i.mime) };
    case 'percentOf': return { result: percentOf(c.input.percent as number, c.input.value as number) };
    case 'whatPercent': return { result: whatPercent(c.input.part as number, c.input.whole as number) };
    case 'percentChange': return { result: percentChange(c.input.from as number, c.input.to as number) };
    case 'applyPercent': return { result: applyPercent(c.input.value as number, c.input.percent as number, c.input.direction as 'increase' | 'decrease') };
    case 'countText': return countText(c.input.text as string);
    case 'ageBetween': return ageBetween(D(c.input.birth), D(c.input.on));
    case 'nextBirthday': return nextBirthday(D(c.input.birth), D(c.input.on));
    case 'daysBetween': return { days: daysBetween(D(c.input.from), D(c.input.to)) };
    case 'discount': return discount(c.input.price as number, c.input.percent as number, c.input.extraPercent as number, c.input.taxPercent as number);
    case 'findDiscountPercent': return { percent: findDiscountPercent(c.input.original as number, c.input.sale as number) };
    case 'loan': {
      const l = loan(c.input.principal as number, c.input.annualRate as number, c.input.months as number);
      return { monthly: l.monthly, totalPayment: l.totalPayment, totalInterest: l.totalInterest, rows: l.rows.length, first: l.rows[0], last: l.rows[l.rows.length - 1] };
    }
    case 'convertUnit': return { result: convertUnit(c.input.category as string, c.input.value as number, c.input.from as string, c.input.to as string) };
    case 'convertCase': return { text: convertCase(c.input.mode as CaseMode, c.input.text as string) };
    case 'buildCharset': return { text: buildCharset(c.input as unknown as Parameters<typeof buildCharset>[0]) };
    case 'entropyBits': return { bits: entropyBits(c.input.length as number, c.input.poolSize as number) };
    case 'strengthLabel': return { text: strengthLabel(c.input.bits as number) };
    case 'dateDifference': return dateDifference(D(c.input.from), D(c.input.to));
    case 'charStats': return charStats(c.input.text as string);
    case 'limitStatus': return limitStatus(c.input.length as number, c.input.limit as number);
    case 'profit': return profit(c.input.cost as number, c.input.price as number);
    case 'priceFromMargin': return priceFromMargin(c.input.cost as number, c.input.margin as number);
    case 'priceFromMarkup': return priceFromMarkup(c.input.cost as number, c.input.markup as number);
    case 'roi': return roi(c.input.invested as number, c.input.finalValue as number, c.input.years as number | null);
    case 'fuelTrip': return fuelTrip(c.input as unknown as Parameters<typeof fuelTrip>[0] & { fn: string });
    case 'convertStorage': return { result: convertStorage(c.input.value as number, c.input.from as string, c.input.to as string) };
    case 'filesFit': return { count: filesFit(c.input.capacity as number, c.input.capacityUnit as string, c.input.fileSize as number, c.input.fileUnit as string) };
    case 'countdown': return countdown(c.input.nowMs as number, c.input.targetMs as number);
    case 'convertZone': return convertZone(c.input.date as string, c.input.time as string, c.input.from as string, c.input.to as string);
    case 'formatText': return { text: formatText(c.input.text as string, c.input.options as FormatOptions) };
    case 'qrModules': return { modules: qrModuleCount(c.input.bytes as number, c.input.ecc as Ecc) };
    case 'contrastRatio': return { ratio: contrastRatio(c.input.a as string, c.input.b as string) };
    case 'cropRect': return cropRect(c.input.width as number, c.input.height as number, c.input.ratio as number | null, c.input.zoom as number, c.input.posX as number, c.input.posY as number);
    case 'layoutPdfPage': return layoutPdfPage(c.input.imageWidth as number, c.input.imageHeight as number, c.input.size as PageSize, c.input.orientation as Orientation, c.input.margin as number);
    case 'parseRanges': { const r = parseRanges(c.input.input as string, c.input.pageCount as number); return r.ok ? { ok: true, groups: r.groups } : { ok: false }; }
    case 'pagesAfterDelete': { const r = pagesAfterDelete(c.input.pageCount as number, c.input.input as string); return r.ok ? { ok: true, pages: r.pages } : { ok: false }; }
    case 'splitEvery': return splitEvery(c.input.pageCount as number, c.input.every as number);
    case 'mergePlan': return mergePlan(c.input.pageCounts as number[]);
    case 'bmi': return bmi(c.input.kg as number, c.input.cm as number);
    case 'bmiImperial': return bmiImperial(c.input.pounds as number, c.input.inches as number);
    case 'compound': return compound(c.input.principal as number, c.input.rate as number, c.input.years as number, c.input.perYear as number, c.input.monthly as number);
    case 'roas': return roas(c.input.spend as number, c.input.revenue as number, c.input.margin as number | null);
    case 'salary': return salary(c.input.amount as number, c.input.period as Period, c.input.hoursPerWeek as number, c.input.daysPerWeek as number, c.input.weeksPerYear as number);
    case 'takeHome': return takeHome(c.input.gross as number, c.input.taxPercent as number, c.input.deductionPercent as number, c.input.fixed as number);
    case 'rotatedSize': return rotatedSize(c.input.width as number, c.input.height as number, c.input.rotation as Rotation);
    case 'turn': return { rotation: turn(c.input.current as Rotation, c.input.by as 90 | -90) };
    case 'base64': { const b = bytesToBase64(Uint8Array.from(c.input.bytes as number[])); return { base64: b, length: base64Length((c.input.bytes as number[]).length) === b.length ? b.length : -1 }; }
    case 'color': { const rgb = { r: c.input.r as number, g: c.input.g as number, b: c.input.b as number }; return { hex: rgbToHex(rgb), ...rgbToHsl(rgb) }; }
    case 'isHeic': return { heic: isHeic(Uint8Array.from(c.input.bytes as number[])) };
    case 'rotationAfter': return { rotation: rotationAfter(c.input.current as number, c.input.turn as Turn) };
    case 'watermarkOrigin': return watermarkOrigin(c.input.pageW as number, c.input.pageH as number, c.input.textW as number, c.input.textH as number, c.input.angle as number);
    case 'pageSizeName': return { name: pageSizeName(c.input.width as number, c.input.height as number) };
    case 'pdfVersion': return { version: pdfVersion(Uint8Array.from(c.input.bytes as number[])) };
    case 'formatPdfDate': return { text: formatPdfDate(c.input.ms === null ? undefined : new Date(c.input.ms as number)) };
    case 'removeDuplicateLines': return removeDuplicateLines(c.input.text as string, { caseSensitive: c.input.caseSensitive as boolean, trim: c.input.trim as boolean, removeEmpty: c.input.removeEmpty as boolean });
    case 'removeExtraSpaces': return removeExtraSpaces(c.input.text as string, { collapse: c.input.collapse as boolean, trimLines: c.input.trimLines as boolean, limitBlankLines: c.input.limitBlankLines as boolean, fixSpecialSpaces: c.input.fixSpecialSpaces as boolean });
    case 'reverseText': return { text: reverseText(c.input.text as string, c.input.mode as ReverseMode) };
    case 'sortLines': return { text: sortLines(c.input.text as string, { by: c.input.by as SortBy, descending: c.input.descending as boolean, caseSensitive: c.input.caseSensitive as boolean, removeEmpty: c.input.removeEmpty as boolean }) };
    case 'findAndReplace': return findAndReplace(c.input.text as string, c.input.find as string, c.input.replace as string, { matchCase: c.input.matchCase as boolean, wholeWord: c.input.wholeWord as boolean, regex: c.input.regex as boolean });
    case 'generateLorem': return { text: generateLorem(c.input.unit as LoremUnit, c.input.count as number, c.input.start as boolean, c.input.seed as number) };
    case 'diffStats': { const r = diffLines(c.input.a as string, c.input.b as string, { ignoreCase: c.input.ignoreCase as boolean, ignoreSpace: c.input.ignoreSpace as boolean }); if ('error' in r) throw new Error(r.error); return { same: r.same, removed: r.removed, added: r.added }; }
    case 'jsonValid': return { valid: parseJson(c.input.text as string).ok };
    case 'jsonFormat': { const r = formatJson(c.input.text as string, { indent: c.input.indent as JsonFormatOptions['indent'], sortKeys: c.input.sortKeys as boolean }); if (!r.ok) throw new Error(r.error.message); return { text: r.text }; }
    case 'base64Encode': return { text: encodeBase64(c.input.text as string, { urlSafe: c.input.urlSafe as boolean, padding: c.input.padding as boolean }) };
    case 'base64Decode': return decodeBase64(c.input.text as string);
    case 'base64DecodeOk': return { ok: decodeBase64(c.input.text as string).ok };
    case 'urlEncode': return encodeUrl(c.input.text as string, c.input.scope as UrlScope);
    case 'urlDecode': return decodeUrl(c.input.text as string, c.input.plus as boolean);
    case 'urlDecodeOk': return { ok: decodeUrl(c.input.text as string, false).ok };
    case 'uuidFromBytes': return { text: uuidFromBytes(Uint8Array.from((c.input.hex as string).match(/../g)!.map((h) => parseInt(h, 16)))) };
    case 'uuidFormat': return { text: formatUuid(uuidFromBytes(Uint8Array.from((c.input.hex as string).match(/../g)!.map((h) => parseInt(h, 16)))), { uppercase: c.input.uppercase as boolean, hyphens: c.input.hyphens as boolean }) };
    case 'randomValid': return { ok: validateRandom(c.input.min as number, c.input.max as number, c.input.count as number, c.input.unique as boolean) === null };
    case 'minifyCss': return { text: minifyCss(c.input.text as string).text };
    case 'formatHtml': return { text: formatHtml(c.input.text as string, c.input.indent as 2 | 4 | 'tab') };
    case 'etsyProfit': return etsyProfit(c.input as unknown as EtsyInput);
    case 'ebayProfit': return ebayProfit(c.input as unknown as EbayInput);
    case 'amazonProfit': return amazonProfit(c.input as unknown as AmazonInput);
    case 'shopifyProfit': return shopifyProfit(c.input as unknown as ShopifyInput);
    case 'breakEven': return breakEven(c.input.fixed as number, c.input.price as number, c.input.variable as number, c.input.target as number);
    case 'roasBreakEven': return roasBreakEven(c.input as unknown as RoasBreakEvenInput);
    case 'taxCalc': return taxCalc(c.input.amount as number, c.input.ratePct as number, c.input.mode as TaxMode);
    case 'splitTax': return splitTax(c.input.tax as number);
    case 'shippingCost': return shippingCost(c.input as unknown as ShippingInput);
    case 'barcode': return encodeBarcode(c.input.type as BarcodeType, c.input.text as string);
    case 'barcodeOk': return { ok: encodeBarcode(c.input.type as BarcodeType, c.input.text as string).ok };
    case 'buildUtm': return buildUtm(c.input.input as UtmInput, c.input.options as UtmOptions);
    case 'signatureHtml': return signatureHtml(c.input.fields as SignatureFields);
    case 'invoiceTotals': return invoiceTotals(c.input.items as InvoiceItem[], c.input.discountPct as number, c.input.taxPct as number);
    case 'validateTarget': { const r = validateTarget(c.input.raw as string, c.input.own as string[]); return r.ok ? { ok: true, url: r.url } : { ok: false }; }
    case 'videoOutputName': return videoOutputName(c.input.name as string, c.input.ext as string);
    case 'hasExtension': return hasExtension(c.input.name as string, c.input.exts as string[]);
    case 'frameTimes': return frameTimes(c.input.start as number, c.input.seconds as number, c.input.fps as number);
    case 'gifSize': return gifSize(c.input.vw as number, c.input.vh as number, c.input.width as number);
    case 'ffmpegInputName': return ffmpegInputName(c.input.name as string);
    case 'ffmpegArgs': return ffmpegArgs(c.input.target as FfmpegTarget, c.input.input as string, c.input.deinterlace as boolean);
    case 'renderSize': return renderSize(c.input.widthPt as number, c.input.heightPt as number, c.input.dpi as number);
    case 'pageFileName': return { name: pageFileName(c.input.base as string, c.input.page as number, c.input.total as number, c.input.ext as string) };
    case 'compressLevel': return compressLevel(c.input.level as Level);
    case 'compressDims': return compressDims(c.input.width as number, c.input.height as number, c.input.maxSide as number);
    case 'convertCurrency': return { result: convertCurrency(c.input.amount as number, c.input.from as string, c.input.to as string, c.input.rates as Record<string, number>) };
    case 'maskToAlpha': return { alpha: Array.from(maskToAlpha(Float32Array.from(c.input.values as number[]))) };
    case 'validateOutput': return { ok: validateOutput(i.width, i.height).ok };
    default: throw new Error(`unknown fn ${i.fn}`);
  }
}

for (const slug of ['image-compressor', 'image-resizer', 'image-converter', 'percentage-calculator', 'word-counter', 'age-calculator', 'discount-calculator', 'loan-emi-calculator', 'unit-converter', 'case-converter', 'password-generator', 'date-difference-calculator', 'character-counter', 'profit-margin-calculator', 'roi-calculator', 'fuel-cost-calculator', 'storage-calculator', 'countdown-calculator', 'time-zone-converter', 'text-formatter', 'qr-code-generator', 'image-cropper', 'image-to-pdf', 'pdf-merger', 'pdf-splitter', 'pdf-page-extractor', 'pdf-compressor', 'currency-converter', 'background-remover', 'bmi-calculator', 'compound-interest-calculator', 'roas-calculator', 'salary-calculator', 'image-rotator', 'image-to-base64', 'color-picker', 'jpg-to-png', 'png-to-jpg', 'webp-converter', 'heic-to-jpg', 'pdf-rotator', 'pdf-page-deleter', 'pdf-watermark', 'pdf-metadata-viewer', 'jpg-to-pdf', 'pdf-to-jpg', 'remove-duplicate-lines', 'remove-extra-spaces', 'text-reverser', 'text-sorter', 'find-and-replace', 'lorem-ipsum-generator', 'text-diff-checker', 'json-formatter', 'json-validator', 'base64-encoder-decoder', 'url-encoder-decoder', 'html-formatter', 'css-minifier', 'uuid-generator', 'random-number-generator', 'etsy-fee-calculator', 'ebay-fee-calculator', 'amazon-fba-calculator', 'shopify-profit-calculator', 'break-even-calculator', 'roas-break-even-calculator', 'vat-calculator', 'sales-tax-calculator', 'gst-calculator', 'shipping-cost-calculator', 'utm-link-builder', 'email-signature-generator', 'barcode-generator', 'invoice-generator', 'url-shortener', 'mov-to-mp4', 'mp4-to-mov', 'mkv-to-mp4', 'mp4-to-webm', 'webm-to-mp4', '3gp-to-mp4', 'mts-to-mp4', 'mp4-to-gif', 'mov-to-gif', 'avi-to-mp4', 'wmv-to-mp4', 'flv-to-mp4', 'mpeg-to-mp4', 'mp4-to-avi', 'mkv-to-avi']) {
  describe(`shared vectors: ${slug}`, () => {
    for (const c of load(slug)) it(c.name, () => expect(run(c)).toEqual(c.expected));
  });
}
