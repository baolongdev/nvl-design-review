import { LexoRank } from '@/lib/utils';
import { chtkRules, formatThreshold, getRule, type ChtkRule } from './chtk-rules';
import { reviews, type ReviewStats } from './reviews';
import { users, type User } from './users';

/**
 * Finding = kết quả kiểm tra **một** tiêu chí CHTK trên **một** hồ sơ.
 *
 * Đây là đơn vị công việc mà người thẩm định thao tác: xem giá trị AI tìm được,
 * đối chiếu ngưỡng, rồi xác nhận hoặc bác bỏ. Vì vậy nó mang cả dữ liệu máy
 * (`found`, `confidence`, `page`, `bbox`) lẫn dữ liệu người (`humanNote`,
 * `verdictId` sau khi duyệt).
 */
export interface BBox {
   x: number;
   y: number;
   w: number;
   h: number;
}

export interface Finding {
   id: string;
   code: string;
   reviewId: string;
   ruleCode: string;
   title: string;
   groupId: string;
   checkTypeId: string;
   verdictId: string;
   severityId: string;
   /** Ngưỡng CHTK, đã format sẵn để hiển thị. */
   expected: string;
   /** Giá trị AI đọc được trên bản vẽ. `null` khi không tìm thấy. */
   found: string | null;
   /** Độ tin cậy của phép trích xuất, 0–1. */
   confidence: number;
   page: number | null;
   bbox: BBox | null;
   aiNote: string;
   humanNote?: string;
   assignee: User | null;
   createdAt: string;
   rank: string;
}

// ─── Ranks (LexoRank, giống cơ chế sắp xếp kéo-thả của Circle) ───────────────
const RANK_COUNT = 260;
const ranks: string[] = [];
{
   let current = new LexoRank('a3c');
   ranks.push(current.toString());
   for (let i = 1; i < RANK_COUNT; i++) {
      current = LexoRank.from(ranks[i - 1]).increment();
      ranks.push(current.toString());
   }
}

const userById = (id: string | null): User | null =>
   id ? (users.find((u) => u.id === id) ?? null) : null;

/** Hash ổn định để dữ liệu demo không đổi giữa server render và client render. */
function hash(str: string): number {
   let h = 2166136261;
   for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
   }
   return Math.abs(h);
}

// ─── Findings viết tay: bám theo 28 ghi chú thẩm định thật trên file PN2.DN ──
// Toạ độ lấy từ docs/TONG_HOP_DANH_GIA.md §4.2 (không gian trang ~1456 × 1166pt).

interface Seed {
   ruleCode: string;
   verdictId: string;
   severityId: string;
   found: string | null;
   confidence: number;
   page: number;
   at: [number, number];
   aiNote: string;
   humanNote?: string;
   assigneeId: string | null;
}

const pn2Seeds: Seed[] = [
   {
      ruleCode: '4.3.1',
      verdictId: 'khong-dat',
      severityId: 'cao',
      found: 'Khe hở 20mm',
      confidence: 0.88,
      page: 4,
      at: [799, 12],
      aiNote:
         'Ghi chú trên mặt đứng ghi khe hở 20mm giữa hai nhà giáp nhau. CHTK quy định 10mm và hoàn thiện ron âm 10mm.',
      humanNote: 'Khe hở 2 nhà giáp nhau rộng 10mm, hoàn thiện theo CHTK.',
      assigneeId: 'hung',
   },
   {
      ruleCode: '4.1.3',
      verdictId: 'khong-dat',
      severityId: 'trung-binh',
      found: 'Ron âm 15x20mm',
      confidence: 0.81,
      page: 4,
      at: [500, 15],
      aiNote: 'Chi tiết ron âm trên bản vẽ ghi 15x20mm, lệch bề rộng so với ngưỡng CHTK 10x20mm.',
      humanNote: 'Xem lại CHTK ron âm.',
      assigneeId: 'hung',
   },
   {
      ruleCode: '4.4.1',
      verdictId: 'khong-dat',
      severityId: 'cao',
      found: 'Có lớp chống thấm gốc xi măng',
      confidence: 0.9,
      page: 4,
      at: [368, 313],
      aiNote: 'Bản vẽ thể hiện lớp chống thấm tại vị trí CHTK quy định không thực hiện.',
      humanNote: 'Theo CHTK: không chống thấm.',
      assigneeId: 'hung',
   },
   {
      ruleCode: '4.1.3',
      verdictId: 'cho-duyet',
      severityId: 'trung-binh',
      found: 'Chi tiết ron âm không theo mẫu điển hình',
      confidence: 0.54,
      page: 4,
      at: [452, 314],
      aiNote:
         'Chi tiết ron âm khác với thiết kế điển hình đã chuẩn hoá. Mức độ ảnh hưởng cần người đánh giá.',
      humanNote: 'DMD/TVTK điều chỉnh chi tiết ron âm theo thiết kế điển hình chuẩn hoá.',
      assigneeId: 'tho',
   },
   {
      ruleCode: '4.4.1',
      verdictId: 'khong-dat',
      severityId: 'cao',
      found: 'Có lớp chống thấm',
      confidence: 0.87,
      page: 4,
      at: [594, 484],
      aiNote: 'Mặt cắt thể hiện lớp chống thấm tại sàn, trái với quy định CHTK cho vị trí này.',
      humanNote: 'Theo CHTK: không thực hiện lớp chống thấm.',
      assigneeId: 'hung',
   },
   {
      ruleCode: '4.2.1',
      verdictId: 'khong-dat',
      severityId: 'trung-binh',
      found: 'Có thể hiện ống thoát sàn vệ sinh',
      confidence: 0.79,
      page: 4,
      at: [745, 507],
      aiNote:
         'Bản vẽ thể hiện ống thoát sàn vệ sinh trong phạm vi bàn giao. CHTK quy định không bàn giao hạng mục này.',
      humanNote: 'Không bàn giao ống thoát sàn vệ sinh.',
      assigneeId: 'hung',
   },
   {
      ruleCode: '4.5.1',
      verdictId: 'khong-dat',
      severityId: 'trung-binh',
      found: 'Có lớp chống thấm chân tường rào',
      confidence: 0.85,
      page: 4,
      at: [284, 754],
      aiNote:
         'Chân tường hàng rào có lớp chống thấm. CHTK ưu tiên dùng sơn màu tối, không chống thấm.',
      humanNote: 'Theo CHTK: chân tường hàng rào không chống thấm.',
      assigneeId: 'hung',
   },
   {
      ruleCode: '5.1.1',
      verdictId: 'khong-dat',
      severityId: 'cao',
      found: 'Thạch cao thường 12mm',
      confidence: 0.83,
      page: 4,
      at: [1088, 747],
      aiNote:
         'Trần ngoài nhà ghi tấm thạch cao 12mm, không phải loại chống ẩm 9mm. Hệ khung chưa ghi rõ Alpha Vĩnh Tường.',
      humanNote:
         'Cập nhật theo CHTK: trần ngoài nhà — hệ khung Alpha VT, tấm thạch cao chống ẩm 9mm.',
      assigneeId: 'hung',
   },
   {
      ruleCode: '1.3',
      verdictId: 'khong-dat',
      severityId: 'nghiem-trong',
      found: 'Kính dán 8.38mm, phụ kiện inox 201',
      confidence: 0.92,
      page: 4,
      at: [1348, 869],
      aiNote:
         'Lan can dùng kính 8.38mm và phụ kiện inox 201. CHTK yêu cầu kính dán cường lực 10.76mm + inox 304 trung cấp.',
      humanNote:
         'Cập nhật theo CHTK: hệ lan can kính dán cường lực 10.76mm + phụ kiện inox 304 trung cấp.',
      assigneeId: 'hung',
   },
   {
      ruleCode: '5.3.1',
      verdictId: 'khong-xac-dinh',
      severityId: 'trung-binh',
      found: null,
      confidence: 0.31,
      page: 4,
      at: [1154, 868],
      aiNote:
         'Không tìm thấy mặt cắt điển hình ban công / lô gia / sân thượng trong bộ bản vẽ. Cần vision AI hoặc người xác minh.',
      humanNote: 'Cập nhật theo CHTK: mặt cắt ban công, lô gia, sân thượng điển hình.',
      assigneeId: 'hung',
   },
   {
      ruleCode: '5.3.2',
      verdictId: 'canh-bao',
      severityId: 'trung-binh',
      found: 'Chênh cao 15mm',
      confidence: 0.66,
      page: 4,
      at: [349, 858],
      aiNote:
         'Đọc được chênh cao ngạch cửa 15mm nhưng ghi chú không nêu độ dốc và bề dày ốp đá. Dữ liệu chưa đủ để kết luận chắc chắn.',
      humanNote: 'Cập nhật theo CHTK: chi tiết ngạch cửa mở (gỗ, nhôm kính), cửa lùa nhôm kính.',
      assigneeId: 'hung',
   },
   {
      ruleCode: '4.1.4',
      verdictId: 'khong-dat',
      severityId: 'trung-binh',
      found: 'Chỉ ngắt nước 15x15mm',
      confidence: 0.84,
      page: 4,
      at: [731, 1108],
      aiNote: 'Chỉ âm ngắt nước mưa ghi 15x15mm. CHTK quy định ron vuông 10x10mm.',
      humanNote: 'Theo CHTK: chỉ âm ngắt nước mưa 10x10mm.',
      assigneeId: 'hung',
   },
   {
      ruleCode: '4.2.5',
      verdictId: 'khong-xac-dinh',
      severityId: 'cao',
      found: null,
      confidence: 0.28,
      page: 4,
      at: [981, 1051],
      aiNote:
         'Không định vị được mặt cắt sàn mái BTCT bằng theo mẫu CHTK. Tiêu chí thuộc nhóm cần phân tích hình học.',
      humanNote: 'Cập nhật theo CHTK: chi tiết sàn mái BTCT bằng.',
      assigneeId: 'hung',
   },
   {
      ruleCode: '4.2.4',
      verdictId: 'khong-dat',
      severityId: 'cao',
      found: 'Có lớp vữa hoàn thiện dày 20mm',
      confidence: 0.86,
      page: 5,
      at: [1182, 230],
      aiNote:
         'Sàn mái thể hiện lớp vữa hoàn thiện. CHTK: không thực hiện lớp vữa — dùng BT đá mi M200, thép D4@250–300, dốc tối thiểu 1.5%.',
      humanNote:
         'Lớp vữa hoàn thiện: không thực hiện — BT đá mi M200, thép D4@250-300, dốc min 1.5%.',
      assigneeId: 'hung',
   },
   {
      ruleCode: '4.2.1',
      verdictId: 'khong-dat',
      severityId: 'cao',
      found: 'Sàn BTCT tầng 1 nằm trong phạm vi bàn giao',
      confidence: 0.89,
      page: 5,
      at: [367, 321],
      aiNote: 'Ghi chú bàn giao bao gồm sàn BTCT tầng 1, trái với CHTK.',
      humanNote: 'Không bàn giao sàn BTCT tầng 1.',
      assigneeId: 'hung',
   },
   {
      ruleCode: '4.1',
      verdictId: 'da-duyet',
      severityId: 'thap',
      found: 'Gạch đặc chèn đỉnh tường',
      confidence: 0.91,
      page: 5,
      at: [947, 675],
      aiNote: 'Ghi chú thể hiện chèn đỉnh tường giáp dầm/sàn bằng gạch đặc — đúng CHTK.',
      humanNote: 'Đã xác nhận. Chèn đỉnh tường giáp dầm, sàn gạch đặc.',
      assigneeId: 'tho',
   },
   {
      ruleCode: '4.1.2',
      verdictId: 'da-duyet',
      severityId: 'thap',
      found: 'Vữa M75 dày 15mm',
      confidence: 0.94,
      page: 5,
      at: [1174, 696],
      aiNote: 'Lớp trát ngoài nhà ghi vữa M75 dày 15mm — khớp ngưỡng CHTK.',
      humanNote: 'Đã xác nhận theo CHTK: lớp trát vữa dày 15mm.',
      assigneeId: 'tho',
   },
   {
      ruleCode: '4.2.3',
      verdictId: 'khong-dat',
      severityId: 'thap',
      found: 'Có trát mặt bậc',
      confidence: 0.78,
      page: 5,
      at: [275, 769],
      aiNote: 'Chi tiết bậc thang thể hiện lớp trát mặt bậc. CHTK quy định không trát.',
      humanNote: 'Không trát mặt bậc.',
      assigneeId: 'hung',
   },
   {
      ruleCode: '5.1.1',
      verdictId: 'khong-dat',
      severityId: 'trung-binh',
      found: 'Thạch cao 9mm, không có thanh shadowline',
      confidence: 0.8,
      page: 6,
      at: [555, 683],
      aiNote: 'Đúng loại tấm 9mm nhưng thiếu thanh shadowline theo chi tiết điển hình CHTK.',
      humanNote:
         'Cập nhật theo CHTK: trần ngoài nhà — tấm thạch cao chống ẩm 9mm có thanh shadowline.',
      assigneeId: 'hung',
   },
   {
      ruleCode: '1.1.1',
      verdictId: 'khong-dat',
      severityId: 'nghiem-trong',
      found: 'Có ốp đá granite mặt tiền',
      confidence: 0.93,
      page: 6,
      at: [252, 809],
      aiNote: 'Mặt đứng thể hiện ốp đá granite. CHTK 4 sao không sử dụng ốp đá mặt tiền.',
      humanNote: 'Không có ốp đá mặt tiền.',
      assigneeId: 'hung',
   },
   {
      ruleCode: '4.4.2',
      verdictId: 'khong-dat',
      severityId: 'trung-binh',
      found: 'Có ghi chú xử lý chống mối',
      confidence: 0.82,
      page: 13,
      at: [485, 756],
      aiNote:
         'Ghi chú chung nêu xử lý chống mối trong giai đoạn thi công — CHTK quy định không thực hiện.',
      humanNote: 'Không bàn giao sàn BTCT tầng 1; không thực hiện chống mối.',
      assigneeId: 'hung',
   },
   {
      ruleCode: '1.4.1',
      verdictId: 'cho-duyet',
      severityId: 'cao',
      found: '2700 x 1100mm',
      confidence: 0.9,
      page: 31,
      at: [917, 775],
      aiNote:
         'Cửa đi mở đo được 2700x1100mm, CHTK quy định 2800x1100mm. Chênh 100mm chiều cao — cần cân nhắc ảnh hưởng tới concept mặt đứng.',
      humanNote:
         'Xem CHTK về cửa đi: chiều cao, chiều rộng, ô fix trên. Nếu không ảnh hưởng lớn → đề xuất DMD đồng bộ theo CHTK.',
      assigneeId: 'tho',
   },
   {
      ruleCode: '1.3.1',
      verdictId: 'canh-bao',
      severityId: 'trung-binh',
      found: 'Kính 12.76mm (6 CL + 0.76 PVB + 6 bán CL)',
      confidence: 0.71,
      page: 43,
      at: [74, 108],
      aiNote:
         'Cấu tạo kính khớp CHTK ở mặt cắt này, nhưng mâu thuẫn với ghi chú lan can trang 4 (8.38mm). Cần thống nhất giữa các trang.',
      humanNote: 'Theo CHTK: kính dày 12.76mm (6mm kính CL + 0.76 PVB + 6mm kính bán CL).',
      assigneeId: 'hung',
   },
   {
      ruleCode: '1.2',
      verdictId: 'cho-duyet',
      severityId: 'trung-binh',
      found: 'Phào chỉ 2 cấp',
      confidence: 0.45,
      page: 43,
      at: [821, 45],
      aiNote:
         'Số cấp phào chỉ thoả ngưỡng nhưng yêu cầu "đơn giản" và định hướng VE không có tiêu chuẩn khách quan để máy đánh giá.',
      humanNote: 'Rà soát định hướng VE.',
      assigneeId: 'tho',
   },
   {
      ruleCode: '5.1.2',
      verdictId: 'khong-dat',
      severityId: 'trung-binh',
      found: 'Có ốp trần cemboard',
      confidence: 0.88,
      page: 44,
      at: [1015, 833],
      aiNote: 'Chi tiết trần thể hiện ốp cemboard. CHTK quy định không sử dụng.',
      humanNote: 'Theo CHTK: không có ốp trần cemboard.',
      assigneeId: 'hung',
   },
   {
      ruleCode: '1.1',
      verdictId: 'cho-duyet',
      severityId: 'thap',
      found: 'Sơn nước ngoại thất + mảng sơn gai',
      confidence: 0.49,
      page: 45,
      at: [402, 467],
      aiNote: 'Vật liệu hoàn thiện khớp CHTK. Định hướng VE cho mảng nhấn cần người quyết định.',
      humanNote: 'Rà soát định hướng VE.',
      assigneeId: 'tho',
   },
   {
      ruleCode: '1.4.2',
      verdictId: 'canh-bao',
      severityId: 'trung-binh',
      found: '2400 x 1500mm',
      confidence: 0.68,
      page: 47,
      at: [480, 66],
      aiNote:
         'Cửa lùa 2400x1500mm không nằm trong danh sách kích thước CHTK (1400/1650/2400). Sai lệch 150mm so với phương án gần nhất.',
      humanNote:
         'Nếu ít ảnh hưởng đến concept → điều chỉnh chi tiết và kích thước cửa đồng bộ với CHTK.',
      assigneeId: 'hung',
   },
   {
      ruleCode: '4.1.1',
      verdictId: 'da-duyet',
      severityId: 'thap',
      found: 'Kicker BT cao 300mm',
      confidence: 0.95,
      page: 5,
      at: [640, 900],
      aiNote: 'Kicker chân tường bê tông cao 300mm tính từ sàn kết cấu — khớp CHTK.',
      humanNote: 'Đã xác nhận.',
      assigneeId: 'tho',
   },
   {
      ruleCode: '1.6',
      verdictId: 'canh-bao',
      severityId: 'cao',
      found: '1.10 m',
      confidence: 0.64,
      page: 12,
      at: [610, 430],
      aiNote:
         'Chiều cao lan can đúng bằng ngưỡng tối thiểu 1.1m. Không còn dung sai thi công — nên xác minh lại tại mặt cắt.',
      assigneeId: 'tho',
   },
   {
      ruleCode: '3.6',
      verdictId: 'khong-dat',
      severityId: 'cao',
      found: '19 bậc',
      confidence: 0.87,
      page: 22,
      at: [880, 520],
      aiNote: 'Đếm được 19 bậc trên mặt cắt thang. CHTK chỉ cho phép 17, 18, 21, 22 hoặc 25 bậc.',
      assigneeId: 'hung',
   },
   {
      ruleCode: '3.5',
      verdictId: 'khong-dat',
      severityId: 'cao',
      found: '185 mm',
      confidence: 0.91,
      page: 22,
      at: [960, 606],
      aiNote: 'Chiều cao bậc thang 185mm vượt ngưỡng tối đa 180mm của CHTK.',
      assigneeId: 'hung',
   },
   {
      ruleCode: '3.7',
      verdictId: 'canh-bao',
      severityId: 'trung-binh',
      found: '17.8 %',
      confidence: 0.62,
      page: 9,
      at: [340, 940],
      aiNote:
         'Độ dốc ramp hầm 17.8%, sát ngưỡng tối đa 18%. Đọc từ ghi chú, chưa đối chiếu được với cao độ hình học.',
      assigneeId: 'tho',
   },
];

// ─── Sinh phần còn lại từ bộ rule để số liệu khớp thống kê của hồ sơ ─────────

function plausiblePassValue(rule: ChtkRule, salt: number): string {
   const { ruleType, threshold, unit } = rule;
   const u = unit ? ` ${unit}` : '';

   if (typeof threshold === 'number') {
      const step = threshold >= 100 ? 10 : threshold >= 10 ? 1 : 0.1;
      const bump = (salt % 3) * step;
      switch (ruleType) {
         case 'min':
            return `${round(threshold + bump)}${u}`;
         case 'max':
            return `${round(threshold - bump)}${u}`;
         default:
            return `${round(threshold)}${u}`;
      }
   }
   if (Array.isArray(threshold) && threshold.length) {
      const pick = threshold[salt % threshold.length];
      if (ruleType === 'range') {
         const [lo, hi] = threshold as [number, number];
         return `${round(lo + ((hi - lo) * (salt % 5)) / 5)}${u}`;
      }
      return `${pick}${u}`;
   }
   if (ruleType === 'absent') return 'Không thể hiện trên bản vẽ';
   if (ruleType === 'present') return 'Có thể hiện theo CHTK';
   return String(threshold ?? '—');
}

const round = (n: number) => Math.round(n * 100) / 100;

const passNote = (rule: ChtkRule, found: string) =>
   rule.ruleType === 'absent'
      ? `Không tìm thấy hạng mục này trên bản vẽ — đúng với quy định "${formatThreshold(rule)}" của CHTK.`
      : `Trích xuất được "${found}" từ ${rule.checkTypeId === 'so-do' ? 'dimension text' : 'ghi chú vật liệu'}, thoả ngưỡng ${formatThreshold(rule)}.`;

function applicableRules(houseType: string, groupIds: string[]): ChtkRule[] {
   return chtkRules.filter(
      (rule) =>
         rule.active &&
         groupIds.includes(rule.groupId) &&
         (rule.appliesTo.length === 0 || rule.appliesTo.includes(houseType))
   );
}

function buildFindings(): Finding[] {
   const out: Finding[] = [];
   let rankIdx = 0;
   let seq = 100;

   for (const review of reviews) {
      const pool = applicableRules(review.houseType, review.groupIds);
      const seeds = review.id === 'rv-01' ? pn2Seeds : [];
      const usedCodes = new Set<string>();

      // 1) Findings viết tay
      for (const seed of seeds) {
         const rule = getRule(seed.ruleCode);
         if (!rule) continue;
         usedCodes.add(`${seed.ruleCode}@${seed.page}`);
         out.push({
            id: `f-${review.id}-${++seq}`,
            code: `TĐ-${seq}`,
            reviewId: review.id,
            ruleCode: rule.code,
            title: rule.name,
            groupId: rule.groupId,
            checkTypeId: rule.checkTypeId,
            verdictId: seed.verdictId,
            severityId: seed.severityId,
            expected: formatThreshold(rule),
            found: seed.found,
            confidence: seed.confidence,
            page: seed.page,
            bbox: { x: seed.at[0], y: Math.max(seed.at[1], 8), w: 168, h: 54 },
            aiNote: seed.aiNote,
            humanNote: seed.humanNote,
            assignee: userById(seed.assigneeId),
            createdAt: review.completedAt ?? review.createdAt,
            rank: ranks[rankIdx++ % RANK_COUNT],
         });
      }

      if (review.status !== 'hoan-thanh') continue;

      // 2) Bù cho đủ thống kê đã công bố ở mock-data/reviews.ts
      const remaining: Record<string, number> = { ...(review.stats as unknown as ReviewStats) };
      for (const f of out.filter((x) => x.reviewId === review.id)) {
         remaining[f.verdictId] = (remaining[f.verdictId] ?? 0) - 1;
      }

      const queue = pool.filter((rule) => !seeds.some((s) => s.ruleCode === rule.code));
      let qi = 0;

      for (const verdictId of [
         'dat',
         'da-duyet',
         'khong-xac-dinh',
         'khong-dat',
         'canh-bao',
         'cho-duyet',
      ]) {
         let need = Math.max(0, remaining[verdictId] ?? 0);
         while (need > 0 && qi < queue.length) {
            const rule = queue[qi++];
            const salt = hash(review.id + rule.code);
            const isUnknown = verdictId === 'khong-xac-dinh';
            const found = isUnknown ? null : plausiblePassValue(rule, salt);
            const page = (salt % review.totalPages) + 1;

            out.push({
               id: `f-${review.id}-${++seq}`,
               code: `TĐ-${seq}`,
               reviewId: review.id,
               ruleCode: rule.code,
               title: rule.name,
               groupId: rule.groupId,
               checkTypeId: rule.checkTypeId,
               verdictId,
               severityId:
                  verdictId === 'dat' || verdictId === 'da-duyet'
                     ? 'thap'
                     : verdictId === 'khong-dat'
                       ? ['nghiem-trong', 'cao', 'trung-binh'][salt % 3]
                       : verdictId === 'khong-xac-dinh'
                         ? 'chua-danh-gia'
                         : 'trung-binh',
               expected: formatThreshold(rule),
               found,
               confidence: isUnknown
                  ? 0.2 + (salt % 15) / 100
                  : verdictId === 'dat' || verdictId === 'da-duyet'
                    ? 0.85 + (salt % 14) / 100
                    : 0.55 + (salt % 30) / 100,
               page: isUnknown ? null : page,
               bbox: isUnknown
                  ? null
                  : { x: 120 + (salt % 1100), y: 90 + (salt % 950), w: 168, h: 54 },
               aiNote: isUnknown
                  ? `Không tìm thấy dữ liệu tương ứng trên ${review.totalPages} trang bản vẽ. Tiêu chí này ${rule.checkTypeId === 'hinh-hoc' ? 'cần phân tích hình học' : 'cần TVTK bổ sung ghi chú'}.`
                  : passNote(rule, found ?? ''),
               humanNote: verdictId === 'da-duyet' ? 'Đã xác nhận.' : undefined,
               assignee:
                  verdictId === 'khong-dat' || verdictId === 'canh-bao'
                     ? userById(review.submittedById)
                     : verdictId === 'cho-duyet'
                       ? userById(review.reviewerId)
                       : null,
               createdAt: review.completedAt ?? review.createdAt,
               rank: ranks[rankIdx++ % RANK_COUNT],
            });
            need--;
         }
      }
   }

   return out;
}

export const findings: Finding[] = buildFindings();

// ─── Truy vấn ────────────────────────────────────────────────────────────────

export const getFinding = (id: string): Finding | undefined => findings.find((f) => f.id === id);

export const findingsOfReview = (reviewId: string): Finding[] =>
   findings.filter((f) => f.reviewId === reviewId);

export function groupFindingsByVerdict(list: Finding[]): Record<string, Finding[]> {
   return list.reduce<Record<string, Finding[]>>((acc, f) => {
      (acc[f.verdictId] ||= []).push(f);
      return acc;
   }, {});
}

export function groupFindingsByGroup(list: Finding[]): Record<string, Finding[]> {
   return list.reduce<Record<string, Finding[]>>((acc, f) => {
      (acc[f.groupId] ||= []).push(f);
      return acc;
   }, {});
}

import { severityOrder } from './severities';

export function sortFindingsBySeverity(list: Finding[]): Finding[] {
   return list
      .slice()
      .sort((a, b) => (severityOrder[a.severityId] ?? 9) - (severityOrder[b.severityId] ?? 9));
}
