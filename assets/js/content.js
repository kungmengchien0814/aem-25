/* AEM-25 零件介紹（中／英）
 * 這裡只放介紹：材料、位置、作用、設計理由。
 * 公開頁不寫尺寸、公差、流道規格、墊片厚度、扭力、壓力和任何計算或實驗數據。 */

export const PARTS = [
  {
    id: 'ep_c', side: 'c',
    name: { zh: '陰極端板', en: 'Cathode end plate' },
    mat:  { zh: '鋁合金，硬陽極處理（藍）', en: 'Aluminium alloy, hard-anodised (blue)' },
    facts: [
      { k: { zh: '位置', en: 'Position' }, v: { zh: '最外側，陰極這一端', en: 'Outermost, at the cathode end' } },
      { k: { zh: '作用', en: 'Role' }, v: { zh: '夾緊、加熱', en: 'Clamping and heating' } },
    ],
    desc: {
      zh: '承受螺栓的夾持力，加熱器也裝在端板裡。選鋁是因為導熱好，整片也輕。代價是鋁會被 KOH 溶解，所以端板從頭到尾不接觸電解液。',
      en: 'Carries the clamping load of the bolts and holds the heaters. Aluminium spreads heat well and keeps the plate light. KOH dissolves aluminium, so the end plate never touches the electrolyte.'
    },
    note: { zh: '正面的 NCUT 是示意字樣，不是官方標誌。', en: 'The NCUT lettering on the face is a placeholder, not an official mark.' },
  },
  {
    id: 'ins_c', side: 'c',
    name: { zh: '陰極 PEEK 屏障', en: 'Cathode PEEK barrier' },
    mat:  { zh: 'PEEK', en: 'PEEK' },
    facts: [
      { k: { zh: '位置', en: 'Position' }, v: { zh: '端板和流道板之間', en: 'Between end plate and flow plate' } },
      { k: { zh: '作用', en: 'Role' }, v: { zh: '電絕緣、擋住 KOH', en: 'Insulates, keeps KOH out' } },
    ],
    desc: {
      zh: '夾在端板和流道板之間，做兩件事。第一是電絕緣：兩片端板經螺栓同電位，流道板各自帶電。第二是化學屏障：它做到和端板一樣大，KOH 碰不到鋁。',
      en: 'Sits between the end plate and the flow plate and does two jobs. It insulates: both end plates share potential through the bolts while each flow plate carries its own. It also blocks chemistry: cut to the full end-plate size, it keeps KOH off the aluminium.'
    },
    note: { zh: '面積做大，端板到流道板的溫差也比較小。', en: 'The larger area also keeps the temperature drop from end plate to flow plate small.' },
  },
  {
    id: 'fp_c', side: 'c',
    name: { zh: '陰極流道板', en: 'Cathode flow plate' },
    mat:  { zh: '實心鎳', en: 'Solid nickel' },
    facts: [
      { k: { zh: '位置', en: 'Position' }, v: { zh: '陰極側，貼著 PEEK 屏障', en: 'Cathode side, against the PEEK barrier' } },
      { k: { zh: '作用', en: 'Role' }, v: { zh: '送電解液、導電', en: 'Feeds electrolyte, carries current' } },
    ],
    desc: {
      zh: '電解液從下方進、對角的上方出，沿著蛇形流道流過整片電極，把產生的氣泡一起帶走。極耳直接從板子銑出來：一個孔接電流，另一個孔接四線量測的電壓線，量電壓的線上沒有電流。',
      en: 'Electrolyte enters low and leaves high at the opposite corner, sweeping the whole electrode through a serpentine channel and carrying the gas bubbles out. The tab is machined from the plate itself: one hole takes the current lead, the other takes the four-wire voltage sense lead, which carries no current.'
    },
    note: { zh: '和陽極板互為鏡像。兩片的極耳一左一右，上方中間那支拉桿從中間穿過。', en: 'A mirror image of the anode plate. The two tabs stand side by side, and the top-centre tie bolt runs between them.' },
  },
  {
    id: 'gk_c', side: 'c',
    name: { zh: '陰極墊片', en: 'Cathode gasket' },
    mat:  { zh: 'PTFE', en: 'PTFE' },
    facts: [
      { k: { zh: '位置', en: 'Position' }, v: { zh: '陰極流道板和膜之間', en: 'Between cathode flow plate and membrane' } },
      { k: { zh: '作用', en: 'Role' }, v: { zh: '密封、決定間隙', en: 'Seals and sets the gap' } },
    ],
    desc: {
      zh: 'PTFE 幾乎不被壓縮，它是硬止擋：夾緊後兩片流道板的間距由墊片厚度決定，螺栓再鎖緊也不會多壓 PTL。窗口比陽極墊片大一點，兩道切邊錯開，膜不會在同一條線上被兩邊剪到。',
      en: 'PTFE barely compresses, so the gasket works as a hard stop: once clamped, the flow-plate gap equals the gasket thickness, and extra bolt torque does not squeeze the PTL further. The window is slightly larger than the anode gasket, so the two cut edges are offset and never shear the membrane on one line.'
    },
    note: { zh: 'PTFE 長時間受壓會慢慢潛變，間距可能隨運轉時間略縮。', en: 'PTFE creeps under sustained load, so the gap can close slightly over long runs.' },
  },
  {
    id: 'pt_c', side: 'c',
    name: { zh: '陰極 PTL', en: 'Cathode PTL' },
    mat:  { zh: '鎳氈', en: 'Nickel felt' },
    facts: [
      { k: { zh: '位置', en: 'Position' }, v: { zh: '陰極墊片的窗口裡', en: 'Inside the cathode gasket window' } },
      { k: { zh: '作用', en: 'Role' }, v: { zh: '傳水、排氣、導電', en: 'Moves water and gas, conducts current' } },
    ],
    desc: {
      zh: '多孔傳輸層（PTL）讓水進到電極、讓氣體離開，同時把電流傳到流道板。它比墊片留下的間隙厚，夾緊後會被壓縮，才能和兩邊保持接觸。',
      en: 'The porous transport layer lets water reach the electrode, lets gas out, and carries current to the flow plate. It is thicker than the gap the gaskets leave, so clamping compresses it and keeps it in contact on both sides.'
    },
    note: { zh: '實際的壓縮狀況，首次組裝時會用感壓紙確認。', en: 'The first build will check the actual compression with pressure-sensitive film.' },
  },
  {
    id: 'mem', side: 'm',
    name: { zh: 'AEM 膜', en: 'AEM membrane' },
    mat:  { zh: '陰離子交換膜', en: 'Anion exchange membrane' },
    facts: [
      { k: { zh: '位置', en: 'Position' }, v: { zh: '正中間', en: 'Centre of the stack' } },
      { k: { zh: '作用', en: 'Role' }, v: { zh: '傳導 OH⁻、隔開氫氣和氧氣', en: 'Conducts OH⁻, separates H₂ and O₂' } },
    ],
    desc: {
      zh: '陰極把水還原成氫氣和 OH⁻，OH⁻ 穿過膜到陽極放出氧氣。觸媒區置中，膜的邊緣夾在兩片墊片之間密封。',
      en: 'The cathode reduces water to hydrogen and OH⁻. The OH⁻ ions cross the membrane to the anode, which releases oxygen. The catalyst area is centred, and the two gaskets clamp and seal the rim.'
    },
    note: { zh: '膜其實很薄，圖裡把這幾層畫厚，才看得見。', en: 'The real membrane is very thin. The model draws these layers thicker so you can see them.' },
  },
  {
    id: 'pt_a', side: 'a',
    name: { zh: '陽極 PTL', en: 'Anode PTL' },
    mat:  { zh: '鎳氈', en: 'Nickel felt' },
    facts: [
      { k: { zh: '位置', en: 'Position' }, v: { zh: '陽極墊片的窗口裡', en: 'Inside the anode gasket window' } },
      { k: { zh: '作用', en: 'Role' }, v: { zh: '傳水、排氣、導電', en: 'Moves water and gas, conducts current' } },
    ],
    desc: {
      zh: '和陰極用同一種鎳氈。鎳在鹼液裡穩定，可以直接放在產氧的陽極。兩側 PTL 一起算壓縮量，因為膜夾在中間會跟著移動。',
      en: 'The same nickel felt as the cathode. Nickel is stable in alkaline electrolyte, so it can sit on the oxygen-evolving anode. Compression is worked out for both PTLs together, because the membrane between them floats.'
    },
    note: null,
  },
  {
    id: 'gk_a', side: 'a',
    name: { zh: '陽極墊片', en: 'Anode gasket' },
    mat:  { zh: 'PTFE', en: 'PTFE' },
    facts: [
      { k: { zh: '位置', en: 'Position' }, v: { zh: '膜和陽極流道板之間', en: 'Between membrane and anode flow plate' } },
      { k: { zh: '作用', en: 'Role' }, v: { zh: '密封、決定間隙', en: 'Seals and sets the gap' } },
    ],
    desc: {
      zh: '和陰極墊片一起決定 MEA 區的總厚度。只用 PTFE：剛性的 PEEK 壓在金屬面上不會密封，除非另外加 O 型環。',
      en: 'Together with the cathode gasket it sets the total MEA-zone thickness. Only PTFE is used: rigid PEEK pressed against metal does not seal without an added O-ring.'
    },
    note: { zh: '墊片厚度差一點，PTL 受到的壓力就會變，所以每次組裝前先量 PTL，再挑墊片。', en: 'A small change in gasket thickness shifts the PTL pressure, so the PTL is measured before each build and the gaskets are picked to match.' },
  },
  {
    id: 'fp_a', side: 'a',
    name: { zh: '陽極流道板', en: 'Anode flow plate' },
    mat:  { zh: '實心鎳', en: 'Solid nickel' },
    facts: [
      { k: { zh: '位置', en: 'Position' }, v: { zh: '陽極側，貼著 PEEK 屏障', en: 'Anode side, against the PEEK barrier' } },
      { k: { zh: '作用', en: 'Role' }, v: { zh: '送電解液、導電', en: 'Feeds electrolyte, carries current' } },
    ],
    desc: {
      zh: '陰極板的鏡像，極耳在另一邊。進出口直接從側面出去，拉桿排成正方形，不會擋到接頭。實心鎳沒有鍍層可破，也沒有鐵、鉻溶出。',
      en: 'The mirror image of the cathode plate, with its tab on the other side. The ports run straight out of the sides, and the square bolt pattern keeps the tie bolts clear of the fittings. Solid nickel has no plating to breach and leaches no iron or chromium.'
    },
    note: { zh: '兩支 PEEK 定位銷先裝在這片上，組裝時用來對準墊片和另一片流道板。', en: 'Two PEEK dowel pins go into this plate first and line up the gaskets and the other flow plate during assembly.' },
  },
  {
    id: 'ins_a', side: 'a',
    name: { zh: '陽極 PEEK 屏障', en: 'Anode PEEK barrier' },
    mat:  { zh: 'PEEK', en: 'PEEK' },
    facts: [
      { k: { zh: '位置', en: 'Position' }, v: { zh: '流道板和端板之間', en: 'Between flow plate and end plate' } },
      { k: { zh: '作用', en: 'Role' }, v: { zh: '電絕緣、擋住 KOH', en: 'Insulates, keeps KOH out' } },
    ],
    desc: {
      zh: '和陰極側相同。它是阻止 KOH 接觸鋁端板的唯一零件，所以做成整片，不開多餘的孔。',
      en: 'Identical to the cathode side. It is the only part that keeps KOH away from the aluminium end plate, so it stays one full sheet with no extra openings.'
    },
    note: { zh: '端板的硬陽極層也絕緣，屏障是第二道。', en: 'The hard-anodised layer on the end plate also insulates. The barrier is the second line.' },
  },
  {
    id: 'ep_a', side: 'a',
    name: { zh: '陽極端板', en: 'Anode end plate' },
    mat:  { zh: '鋁合金，硬陽極處理（藍）', en: 'Aluminium alloy, hard-anodised (blue)' },
    facts: [
      { k: { zh: '位置', en: 'Position' }, v: { zh: '最外側，陽極這一端', en: 'Outermost, at the anode end' } },
      { k: { zh: '作用', en: 'Role' }, v: { zh: '夾緊、加熱', en: 'Clamping and heating' } },
    ],
    desc: {
      zh: '組裝從這片開始：螺栓先穿過陽極端板，其他零件再依序往上疊。端板的接地面不做硬陽，加熱器外殼才能經端板接地。',
      en: 'Assembly starts here: the bolts go through the anode end plate first, then the other parts stack on top. The end plates keep their grounding face masked from anodising so the heater sheaths can ground through the plate.'
    },
    note: { zh: '電解液要先在儲槽預熱，再送進治具。', en: 'The electrolyte is preheated in the reservoir before it reaches the cell.' },
  },
  {
    id: 'bolts', side: 'x',
    name: { zh: '夾持組', en: 'Clamping set' },
    mat:  { zh: '不鏽鋼螺栓、絕緣套管、碟簧', en: 'Stainless bolts, insulating sleeves, disc springs' },
    facts: [
      { k: { zh: '位置', en: 'Position' }, v: { zh: '四角和四邊中點', en: 'Corners and edge midpoints' } },
      { k: { zh: '作用', en: 'Role' }, v: { zh: '夾緊、吸收熱膨脹', en: 'Clamps, absorbs thermal expansion' } },
    ],
    desc: {
      zh: '鎖緊力由墊片密封的需求反推。碟簧會吸收升溫時的膨脹，軸力只會多一點點。兩片絕緣片之間的桿身套 PTFE 套管，螺栓碰不到流道板。',
      en: 'The clamping force is worked back from what the gasket seal needs. Disc springs absorb the thermal expansion as the cell heats up, so the bolt load rises only slightly. A PTFE sleeve covers each shank between the two insulators and keeps the bolts off the flow plates.'
    },
    note: { zh: '螺帽側順序：端板｜PEEK 墊圈｜鋼墊圈｜碟簧｜螺帽。', en: 'Nut side, in order: end plate | PEEK washer | steel washer | disc springs | nut.' },
  },
  {
    id: 'base', side: 'x',
    name: { zh: '立式底座', en: 'Upright stand' },
    mat:  { zh: '工程塑膠', en: 'Engineering plastic' },
    facts: [
      { k: { zh: '位置', en: 'Position' }, v: { zh: '治具下方', en: 'Under the cell' } },
      { k: { zh: '作用', en: 'Role' }, v: { zh: '讓治具立著運轉', en: 'Keeps the cell upright' } },
    ],
    desc: {
      zh: '治具立著用，兩側流道都是下方進、上方出，氣泡順著流動方向往上排。',
      en: 'The cell runs upright, with both flow fields fed at the bottom and drained at the top, so bubbles rise with the flow.'
    },
    note: null,
  },
];

export const UI = {
  zh: {
    material: '材料', prev: '上一個', next: '下一個',
    count: (i, n) => String(i).padStart(2, '0') + ' / ' + n,
    pin: (i, name) => '第 ' + i + ' 號：' + name,
    canvas: (sel, e) => 'AEM-25 3D 爆炸圖，拆開 ' + Math.round(e * 100) + ' %' + (sel ? '，已選：' + sel : '') + '。可用方向鍵旋轉，加減號縮放。',
    explodeVal: e => Math.round(e * 100) + ' %',
    introH: '點一個零件', introP: '在模型上點零件，或從清單挑。拖曳可以旋轉，<span class="on-mouse">按住 <kbd class="zk">Ctrl</kbd> 滾動或用觸控板雙指</span><span class="on-touch">雙指</span>可以縮放。',
    layers: '十一層，由陰極到陽極：端板、PEEK 屏障、流道板、墊片、PTL、膜，再對稱回到陽極端板。另外兩組是夾持組和底座。',
    clear: '取消選取',
  },
  en: {
    material: 'Material', prev: 'Previous', next: 'Next',
    count: (i, n) => String(i).padStart(2, '0') + ' / ' + n,
    pin: (i, name) => 'Part ' + i + ': ' + name,
    canvas: (sel, e) => 'AEM-25 3D exploded view, ' + Math.round(e * 100) + ' % apart' + (sel ? ', selected: ' + sel : '') + '. Arrow keys rotate, plus and minus zoom.',
    explodeVal: e => Math.round(e * 100) + ' %',
    introH: 'Pick a part', introP: '<span class="on-mouse">Click</span><span class="on-touch">Tap</span> a part on the model or choose one from the list. Drag to rotate; <span class="on-mouse">hold <kbd class="zk">Ctrl</kbd> and scroll, or pinch on a trackpad,</span><span class="on-touch">pinch</span> to zoom.',
    layers: 'Eleven layers from cathode to anode: end plate, PEEK barrier, flow plate, gasket, PTL and membrane, then the mirror image back out to the anode end plate. The clamping set and stand make thirteen groups.',
    clear: 'Clear selection',
  },
};
