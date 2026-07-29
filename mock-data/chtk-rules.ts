import { criteriaGroups } from './criteria-groups';

/**
 * Bộ tiêu chuẩn CHTK 4 SAO — Nhà ở thấp tầng.
 *
 * Nguồn: `references/TIEU CHI CHTK NHA O THAP TANG_gui CDS.xlsx`, sheet "4 SAO",
 * đã tổng hợp trong docs/TONG_HOP_DANH_GIA.md §3.2.
 *
 * Mỗi rule là một đơn vị kiểm tra độc lập. `ruleType` + `threshold` quyết định
 * phép so sánh; `searchKeywords` / `searchPattern` quyết định cách định vị giá
 * trị trên bản vẽ. `checkTypeId` cho biết độ tin cậy kỳ vọng — người thẩm định
 * dùng nó để biết kết quả nào cần soi lại bằng mắt.
 */
export type RuleType =
   | 'min' // giá trị tìm được phải ≥ threshold
   | 'max' // phải ≤ threshold
   | 'exact' // phải bằng threshold
   | 'range' // phải nằm trong [min, max]
   | 'list' // phải thuộc danh sách giá trị cho phép
   | 'pattern' // ghi chú phải khớp regex
   | 'present' // cấu kiện/vật liệu phải xuất hiện trên bản vẽ
   | 'absent'; // theo CHTK là KHÔNG thực hiện — xuất hiện mới là sai

export interface ChtkRule {
   id: string;
   /** Mã tiêu chí như trong Excel: "1.3", "2.1.2"… */
   code: string;
   name: string;
   groupId: string;
   checkTypeId: string;
   ruleType: RuleType;
   /** Ngưỡng. Dạng phụ thuộc ruleType — xem `formatThreshold()`. */
   threshold?: number | number[] | string | string[] | [number, number];
   unit?: string;
   /** Rỗng = áp dụng cho mọi loại nhà. */
   appliesTo: string[];
   searchKeywords: string[];
   searchPattern?: string;
   note?: string;
   active: boolean;
   chtkVersion: string;
}

const r = (
   code: string,
   name: string,
   groupId: string,
   checkTypeId: string,
   ruleType: RuleType,
   rest: Partial<
      Omit<ChtkRule, 'id' | 'code' | 'name' | 'groupId' | 'checkTypeId' | 'ruleType'>
   > = {}
): ChtkRule => ({
   id: `chtk-${code.replace(/\./g, '-')}`,
   code,
   name,
   groupId,
   checkTypeId,
   ruleType,
   appliesTo: [],
   searchKeywords: [],
   active: true,
   chtkVersion: '4-sao',
   ...rest,
});

export const chtkRules: ChtkRule[] = [
   // ─── Nhóm 1 — Mặt ngoài công trình ────────────────────────────────────────
   r('1.1', 'Hoàn thiện mặt tiền', 'mat-ngoai', 'vat-lieu', 'present', {
      threshold: 'Sơn nước ngoại thất; sơn đá / sơn gai cho mảng nhấn',
      searchKeywords: ['sơn nước ngoại thất', 'sơn đá', 'sơn gai', 'hoàn thiện mặt tiền'],
   }),
   r('1.1.1', 'Ốp đá mặt tiền', 'mat-ngoai', 'vat-lieu', 'absent', {
      threshold: 'Không ốp đá mặt tiền',
      searchKeywords: ['ốp đá', 'đá granite', 'đá tự nhiên'],
      note: 'CHTK 4 sao không dùng ốp đá mặt tiền. Xuất hiện trên bản vẽ là sai lệch.',
   }),
   r('1.2', 'Phào chỉ mặt tiền', 'mat-ngoai', 'chu-quan', 'max', {
      threshold: 3,
      unit: 'cấp',
      searchKeywords: ['phào chỉ', 'phào', 'chỉ trang trí'],
      note: 'Đơn giản, tối đa 3 cấp, không đắp vữa. Mức "đơn giản" cần người đánh giá.',
   }),
   r('1.3', 'Lan can kính — độ dày kính', 'mat-ngoai', 'vat-lieu', 'exact', {
      threshold: 10.76,
      unit: 'mm',
      searchKeywords: ['lan can', 'kính dán cường lực', 'inox 304'],
      searchPattern: String.raw`10[.,]76\s*mm`,
      note: 'Kính dán cường lực 10.76mm + phụ kiện inox 304 trung cấp.',
   }),
   r('1.3.1', 'Kính lan can mặt cắt điển hình', 'mat-ngoai', 'vat-lieu', 'exact', {
      threshold: 12.76,
      unit: 'mm',
      searchKeywords: ['kính', 'PVB', 'bán cường lực'],
      searchPattern: String.raw`12[.,]76\s*mm`,
      note: '6mm kính CL + 0.76 PVB + 6mm kính bán CL.',
   }),
   r('1.4.1', 'Cửa đi mở — Cao x Rộng', 'mat-ngoai', 'so-do', 'list', {
      threshold: ['2800x1100', '2800x1650', '2800x2400', '2800x3200'],
      unit: 'mm',
      searchKeywords: ['cửa đi', 'cửa mở', 'cửa chính'],
      searchPattern: String.raw`2800\s*x\s*(1100|1650|2400|3200)`,
   }),
   r('1.4.2', 'Cửa đi lùa — Cao x Rộng', 'mat-ngoai', 'so-do', 'list', {
      threshold: ['2400x1400', '2400x1650', '2400x2400', '2800x2400', '2800x3200'],
      unit: 'mm',
      searchKeywords: ['cửa lùa', 'cửa trượt'],
   }),
   r('1.5.1', 'Cửa sổ mở quay / mở bật', 'mat-ngoai', 'so-do', 'list', {
      threshold: ['1500x700', '1500x1500', '1900x1500', '2800x1500'],
      unit: 'mm',
      searchKeywords: ['cửa sổ', 'mở quay', 'mở bật'],
   }),
   r('1.5.2', 'Vách kính cố định', 'mat-ngoai', 'so-do', 'range', {
      threshold: [1500, 2400],
      unit: 'mm',
      searchKeywords: ['vách kính', 'kính cố định', 'ô fix'],
   }),
   r('1.6', 'Chiều cao lan can', 'mat-ngoai', 'so-do', 'min', {
      threshold: 1.1,
      unit: 'm',
      searchKeywords: ['lan can', 'chiều cao lan can', 'tay vịn'],
   }),
   r('1.7', 'Chiều cao cổng / hàng rào', 'mat-ngoai', 'so-do', 'range', {
      threshold: [1.2, 2.6],
      unit: 'm',
      searchKeywords: ['cổng', 'hàng rào', 'tường rào'],
   }),
   r('1.8.1', 'Chênh cote trệt – vỉa hè (Shophouse)', 'mat-ngoai', 'so-do', 'min', {
      threshold: 150,
      unit: 'mm',
      appliesTo: ['shophouse'],
      searchKeywords: ['cote', 'cao độ trệt', 'vỉa hè'],
   }),
   r('1.8.2', 'Chênh cote trệt – vỉa hè (loại nhà khác)', 'mat-ngoai', 'so-do', 'min', {
      threshold: 450,
      unit: 'mm',
      appliesTo: ['townhouse', 'semi-villa', 'single-villa', 'shop-villa'],
      searchKeywords: ['cote', 'cao độ trệt', 'vỉa hè'],
   }),
   r('1.9.1', 'Cao độ tầng 1 so vỉa hè — có hầm (Townhouse)', 'mat-ngoai', 'so-do', 'min', {
      threshold: 1.2,
      unit: 'm',
      appliesTo: ['townhouse'],
      searchKeywords: ['tầng hầm', 'cao độ tầng 1', 'vỉa hè'],
   }),
   r('1.9.2', 'Cao độ tầng 1 so vỉa hè — có hầm (Shophouse)', 'mat-ngoai', 'so-do', 'min', {
      threshold: 1.5,
      unit: 'm',
      appliesTo: ['shophouse'],
      searchKeywords: ['tầng hầm', 'cao độ tầng 1', 'vỉa hè'],
   }),
   r('1.10.1', 'Lọt lòng nhà xe', 'mat-ngoai', 'so-do', 'min', {
      threshold: [2.8, 5.6] as [number, number],
      unit: 'm',
      appliesTo: ['shophouse', 'townhouse', 'semi-villa', 'shop-villa'],
      searchKeywords: ['nhà xe', 'gara', 'chỗ đậu xe'],
      note: 'Lọt lòng tối thiểu 2.8 x 5.6m.',
   }),
   r('1.10.2', 'Lọt lòng nhà xe — Single Villa', 'mat-ngoai', 'so-do', 'min', {
      threshold: [5.6, 5.6] as [number, number],
      unit: 'm',
      appliesTo: ['single-villa'],
      searchKeywords: ['nhà xe', 'gara'],
   }),

   // ─── Nhóm 2 — Kích thước công trình ───────────────────────────────────────
   r('2.1.1', 'Chiều cao tầng hầm — Shophouse', 'kich-thuoc', 'so-do', 'min', {
      threshold: 3.3,
      unit: 'm',
      appliesTo: ['shophouse'],
      searchKeywords: ['tầng hầm', 'chiều cao tầng hầm'],
   }),
   r('2.1.2', 'Chiều cao tầng hầm — Townhouse / Semi / Single', 'kich-thuoc', 'so-do', 'min', {
      threshold: 2.7,
      unit: 'm',
      appliesTo: ['townhouse', 'semi-villa', 'single-villa'],
      searchKeywords: ['tầng hầm', 'chiều cao tầng hầm'],
   }),
   r('2.1.3', 'Chiều cao tầng 1 — Shophouse', 'kich-thuoc', 'so-do', 'min', {
      threshold: 4.0,
      unit: 'm',
      appliesTo: ['shophouse'],
      searchKeywords: ['tầng 1', 'tầng trệt', 'chiều cao tầng'],
   }),
   r('2.1.4', 'Chiều cao tầng 1 — Townhouse / Semi / Single', 'kich-thuoc', 'so-do', 'min', {
      threshold: 3.8,
      unit: 'm',
      appliesTo: ['townhouse', 'semi-villa', 'single-villa'],
      searchKeywords: ['tầng 1', 'tầng trệt', 'chiều cao tầng'],
   }),
   r('2.1.5', 'Chiều cao tầng 2 – 3', 'kich-thuoc', 'so-do', 'min', {
      threshold: 3.4,
      unit: 'm',
      searchKeywords: ['tầng 2', 'tầng 3', 'lầu 1', 'lầu 2'],
   }),
   r('2.1.6', 'Chiều cao tầng tum', 'kich-thuoc', 'so-do', 'min', {
      threshold: 2.7,
      unit: 'm',
      searchKeywords: ['tum', 'tầng tum', 'sân thượng'],
   }),
   r('2.2.1', 'Bề rộng phòng khách', 'kich-thuoc', 'so-do', 'min', {
      threshold: 3.2,
      unit: 'm',
      searchKeywords: ['phòng khách', 'sảnh khách'],
   }),
   r('2.2.2', 'Bề rộng phòng ăn', 'kich-thuoc', 'so-do', 'min', {
      threshold: 2.4,
      unit: 'm',
      searchKeywords: ['phòng ăn', 'bàn ăn'],
   }),
   r('2.2.3', 'Bề rộng phòng bếp', 'kich-thuoc', 'so-do', 'min', {
      threshold: 2.1,
      unit: 'm',
      searchKeywords: ['bếp', 'phòng bếp'],
   }),
   r('2.2.4', 'Bề rộng phòng ngủ master', 'kich-thuoc', 'so-do', 'min', {
      threshold: 2.9,
      unit: 'm',
      searchKeywords: ['phòng ngủ master', 'master bedroom', 'ngủ chính'],
   }),
   r('2.2.5', 'Bề rộng phòng ngủ thường', 'kich-thuoc', 'so-do', 'min', {
      threshold: 2.7,
      unit: 'm',
      searchKeywords: ['phòng ngủ', 'bedroom'],
   }),
   r('2.2.6', 'Bề rộng phòng vệ sinh', 'kich-thuoc', 'so-do', 'min', {
      threshold: 1.45,
      unit: 'm',
      searchKeywords: ['vệ sinh', 'WC', 'toilet'],
   }),
   r('2.2.7', 'Bề rộng ban công giặt phơi', 'kich-thuoc', 'so-do', 'min', {
      threshold: 1.2,
      unit: 'm',
      searchKeywords: ['ban công', 'giặt phơi', 'sân phơi'],
   }),

   // ─── Nhóm 3 — Thang bộ / Ramp hầm ─────────────────────────────────────────
   r('3.1', 'Rộng thông thủy vế thang — Single / Shop Villa', 'thang-ramp', 'so-do', 'min', {
      threshold: 1.0,
      unit: 'm',
      appliesTo: ['single-villa', 'shop-villa'],
      searchKeywords: ['vế thang', 'thông thủy', 'cầu thang'],
   }),
   r(
      '3.2',
      'Rộng thông thủy vế thang — Townhouse / Shophouse / Semi',
      'thang-ramp',
      'so-do',
      'min',
      {
         threshold: 0.9,
         unit: 'm',
         appliesTo: ['townhouse', 'shophouse', 'semi-villa'],
         searchKeywords: ['vế thang', 'thông thủy', 'cầu thang'],
      }
   ),
   r('3.3', 'Bề rộng bậc thang', 'thang-ramp', 'so-do', 'min', {
      threshold: 250,
      unit: 'mm',
      searchKeywords: ['bậc thang', 'mặt bậc', 'cổ bậc'],
   }),
   r('3.3.1', 'Bề rộng bậc thang — nhà TM liên kế', 'thang-ramp', 'so-do', 'min', {
      threshold: 280,
      unit: 'mm',
      appliesTo: ['townhouse', 'shophouse'],
      searchKeywords: ['bậc thang', 'mặt bậc'],
   }),
   r('3.4', 'Chiều cao thông thủy mỗi bậc', 'thang-ramp', 'so-do', 'min', {
      threshold: 2.0,
      unit: 'm',
      searchKeywords: ['thông thủy', 'bậc thang', 'chiều cao thông thủy'],
   }),
   r('3.5', 'Chiều cao bậc thang', 'thang-ramp', 'so-do', 'max', {
      threshold: 180,
      unit: 'mm',
      searchKeywords: ['cao bậc', 'bậc thang', 'cổ bậc'],
   }),
   r('3.6', 'Số bậc thang', 'thang-ramp', 'so-do', 'list', {
      threshold: [17, 18, 21, 22, 25],
      unit: 'bậc',
      searchKeywords: ['số bậc', 'bậc thang'],
   }),
   r('3.7', 'Độ dốc ramp hầm', 'thang-ramp', 'so-do', 'max', {
      threshold: 18,
      unit: '%',
      searchKeywords: ['dốc hầm', 'ramp', 'độ dốc'],
   }),
   r('3.7.1', 'Rộng lọt lòng ramp', 'thang-ramp', 'so-do', 'min', {
      threshold: 2.3,
      unit: 'm',
      searchKeywords: ['ramp', 'lọt lòng', 'dốc hầm'],
   }),

   // ─── Nhóm 4 — Chi tiết cấu tạo điển hình ──────────────────────────────────
   r('4.1', 'Chèn đỉnh tường giáp dầm / sàn', 'cau-tao', 'vat-lieu', 'present', {
      threshold: 'Gạch đặc',
      searchKeywords: ['chèn đỉnh tường', 'gạch đặc', 'giáp dầm'],
   }),
   r('4.1.1', 'Kicker chân tường', 'cau-tao', 'vat-lieu', 'exact', {
      threshold: 300,
      unit: 'mm',
      searchKeywords: ['kicker', 'chân tường', 'bê tông chân tường'],
      note: 'Bê tông cao 300mm tính từ sàn kết cấu.',
   }),
   r('4.1.2', 'Trát vữa ngoài nhà', 'cau-tao', 'vat-lieu', 'exact', {
      threshold: 15,
      unit: 'mm',
      searchKeywords: ['trát vữa', 'M75', 'lớp trát'],
      searchPattern: String.raw`M\s*75.*?(\d+)\s*mm`,
      note: 'Vữa M75, dày 15mm.',
   }),
   r('4.1.3', 'Ron âm tường', 'cau-tao', 'vat-lieu', 'exact', {
      threshold: '10x20',
      unit: 'mm',
      searchKeywords: ['ron âm', 'ron', 'khe âm'],
      searchPattern: String.raw`10\s*x\s*20`,
      note: '10x20mm hoặc theo thiết kế được duyệt.',
   }),
   r('4.1.4', 'Chỉ ngắt nước mưa', 'cau-tao', 'vat-lieu', 'exact', {
      threshold: '10x10',
      unit: 'mm',
      searchKeywords: ['ngắt nước', 'chỉ âm', 'nước mưa'],
      searchPattern: String.raw`10\s*x\s*10`,
      note: 'Ron vuông 10x10mm.',
   }),
   r('4.1.5', 'Lưới chống nứt', 'cau-tao', 'vat-lieu', 'min', {
      threshold: 150,
      unit: 'mm',
      searchKeywords: ['lưới chống nứt', 'thép hàn', '25x25'],
      note: 'Thép hàn 25x25mm, phủ tối thiểu 150mm mỗi bên.',
   }),
   r('4.2.1', 'Bàn giao sàn BTCT tầng 1', 'cau-tao', 'vat-lieu', 'absent', {
      threshold: 'Không bàn giao',
      searchKeywords: ['sàn BTCT tầng 1', 'bàn giao sàn'],
   }),
   r('4.2.2', 'Kicker sàn mái', 'cau-tao', 'vat-lieu', 'exact', {
      threshold: 100,
      unit: 'mm',
      searchKeywords: ['kicker sàn mái', 'FFL', 'sàn mái'],
      note: 'Đỉnh kicker cao 100mm so với FFL.',
   }),
   r('4.2.3', 'Trát mặt bậc', 'cau-tao', 'vat-lieu', 'absent', {
      threshold: 'Không trát',
      searchKeywords: ['trát mặt bậc', 'mặt bậc'],
   }),
   r('4.2.4', 'Sàn mái BTCT — lớp cấu tạo', 'cau-tao', 'vat-lieu', 'min', {
      threshold: 40,
      unit: 'mm',
      searchKeywords: ['sàn mái', 'đá mi', 'M200', 'D4'],
      note: 'BT đá mi M200, thép D4@250–300, dày ≥40mm, dốc ≥1.5%. Không có lớp vữa hoàn thiện.',
   }),
   r('4.2.5', 'Chi tiết sàn mái BTCT bằng', 'cau-tao', 'hinh-hoc', 'present', {
      threshold: 'Có mặt cắt chi tiết theo CHTK',
      searchKeywords: ['sàn mái BTCT', 'mặt cắt sàn mái'],
   }),
   r('4.2.6', 'Trát trong nhà', 'cau-tao', 'vat-lieu', 'absent', {
      threshold: 'Không trát',
      searchKeywords: ['trát trong nhà', 'trát tường trong'],
   }),
   r('4.3.1', 'Khe hở 2 nhà giáp nhau — mặt đứng', 'cau-tao', 'so-do', 'exact', {
      threshold: 10,
      unit: 'mm',
      searchKeywords: ['khe hở', 'hai nhà', 'giáp nhau'],
      note: 'Rộng 10mm, hoàn thiện ron âm 10mm.',
   }),
   r('4.3.2', 'Khe hở mái — hai nhà cao bằng nhau', 'cau-tao', 'so-do', 'min', {
      threshold: 70,
      unit: 'mm',
      searchKeywords: ['khe hở mái', 'đan BTCT'],
      note: 'Kicker ≥300mm, đan BTCT dày ≥70mm.',
   }),
   r('4.4', 'Chống thấm gốc PU — cuộn lên tường', 'cau-tao', 'vat-lieu', 'min', {
      threshold: 300,
      unit: 'mm',
      searchKeywords: ['chống thấm', 'gốc PU', 'cuộn lên'],
   }),
   r('4.4.1', 'Lớp chống thấm tại vị trí theo CHTK', 'cau-tao', 'vat-lieu', 'absent', {
      threshold: 'Không thực hiện',
      searchKeywords: ['chống thấm', 'lớp chống thấm'],
      note: 'Một số vị trí CHTK quy định không thực hiện chống thấm — thể hiện thừa là sai lệch.',
   }),
   r('4.4.2', 'Xử lý chống mối giai đoạn thi công', 'cau-tao', 'vat-lieu', 'absent', {
      threshold: 'Không xử lý',
      searchKeywords: ['chống mối', 'mối'],
   }),
   r('4.5', 'Sê nô', 'cau-tao', 'vat-lieu', 'min', {
      threshold: 15,
      unit: 'mm',
      searchKeywords: ['sê nô', 'seno', 'máng nước'],
      note: 'Thành M75 dày ≥15mm, đáy ≥30mm, dốc ≥2%.',
   }),
   r('4.5.1', 'Chân tường rào — chống thấm', 'cau-tao', 'vat-lieu', 'absent', {
      threshold: 'Không chống thấm',
      searchKeywords: ['chân tường rào', 'tường rào', 'chống thấm'],
      note: 'Ưu tiên dùng sơn màu tối thay cho lớp chống thấm.',
   }),

   // ─── Nhóm 5 — Chi tiết hoàn thiện điển hình ───────────────────────────────
   r('5.1', 'Trần ngoài nhà — vùng biển', 'hoan-thien', 'vat-lieu', 'list', {
      threshold: ['Silicate 6mm', 'Thạch cao chống ẩm 9mm'],
      searchKeywords: ['trần ngoài', 'silicate', 'thạch cao chống ẩm'],
   }),
   r('5.1.1', 'Trần ngoài nhà — vùng đồng bằng', 'hoan-thien', 'vat-lieu', 'exact', {
      threshold: 9,
      unit: 'mm',
      searchKeywords: ['trần ngoài', 'thạch cao chống ẩm', 'shadowline'],
      note: 'Tấm thạch cao chống ẩm 9mm, có thanh shadowline.',
   }),
   r('5.1.2', 'Ốp trần cemboard', 'hoan-thien', 'vat-lieu', 'absent', {
      threshold: 'Không có',
      searchKeywords: ['cemboard', 'ốp trần'],
   }),
   r('5.2', 'Hệ khung trần', 'hoan-thien', 'vat-lieu', 'pattern', {
      threshold: 'Alpha Vĩnh Tường 4000 — bước khung 406x1000mm',
      searchKeywords: ['Alpha', 'Vĩnh Tường', 'hệ khung', '406'],
      searchPattern: String.raw`(alpha|vĩnh\s*tường).*?(4000|406\s*x\s*1000)`,
   }),
   r('5.2.1', 'Trần bê tông — lớp hoàn thiện', 'hoan-thien', 'vat-lieu', 'exact', {
      threshold: 15,
      unit: 'mm',
      searchKeywords: ['trần bê tông', 'trát', 'M75', 'sơn nước'],
      note: 'Trát M75 dày 15mm + sơn nước.',
   }),
   r(
      '5.3.1',
      'Mặt cắt ban công / lô gia / sân thượng điển hình',
      'hoan-thien',
      'hinh-hoc',
      'present',
      {
         threshold: 'Có mặt cắt điển hình theo CHTK',
         searchKeywords: ['ban công', 'lô gia', 'sân thượng', 'mặt cắt'],
      }
   ),
   r('5.3.2', 'Ngạch cửa mở — gỗ / nhôm kính', 'hoan-thien', 'so-do', 'min', {
      threshold: 20,
      unit: 'mm',
      searchKeywords: ['ngạch cửa', 'ngưỡng cửa', 'cửa mở'],
      note: 'Chênh cao tối thiểu 20mm, dốc ≥1.5%, ốp đá dày 18±2mm.',
   }),
   r('5.3.3', 'Ngạch cửa lùa nhôm kính', 'hoan-thien', 'hinh-hoc', 'present', {
      threshold: 'Có chi tiết ngạch cửa lùa theo CHTK',
      searchKeywords: ['ngạch cửa lùa', 'cửa lùa'],
   }),
   r('5.4', 'Chân tường ngoài nhà', 'hoan-thien', 'so-do', 'exact', {
      threshold: 50,
      unit: 'mm',
      searchKeywords: ['chân tường ngoài', 'FFL sân', 'sơn nước'],
      note: 'Sơn nước, âm xuống FFL sân 5cm.',
   }),
];

/** Hiển thị ngưỡng dưới dạng chuỗi người đọc được — dùng chung ở bảng và panel. */
export function formatThreshold(rule: ChtkRule): string {
   const { ruleType, threshold, unit } = rule;
   const u = unit ? ` ${unit}` : '';

   if (threshold === undefined) return '—';

   switch (ruleType) {
      case 'min':
         return Array.isArray(threshold)
            ? `≥ ${(threshold as number[]).join(' × ')}${u}`
            : `≥ ${threshold}${u}`;
      case 'max':
         return `≤ ${threshold}${u}`;
      case 'exact':
         return `= ${threshold}${u}`;
      case 'range': {
         const [lo, hi] = threshold as [number, number];
         return `${lo} – ${hi}${u}`;
      }
      case 'list':
         return (threshold as (string | number)[]).join(' / ') + u;
      case 'present':
         return `Phải có: ${threshold}`;
      case 'absent':
         return `${threshold}`;
      case 'pattern':
         return String(threshold);
      default:
         return String(threshold);
   }
}

export const getRule = (code: string): ChtkRule | undefined =>
   chtkRules.find((rule) => rule.code === code);

export function countRulesByGroup(): Record<string, number> {
   return criteriaGroups.reduce<Record<string, number>>((acc, group) => {
      acc[group.id] = chtkRules.filter((rule) => rule.groupId === group.id).length;
      return acc;
   }, {});
}

export function countRulesByCheckType(): Record<string, number> {
   return chtkRules.reduce<Record<string, number>>((acc, rule) => {
      acc[rule.checkTypeId] = (acc[rule.checkTypeId] ?? 0) + 1;
      return acc;
   }, {});
}
