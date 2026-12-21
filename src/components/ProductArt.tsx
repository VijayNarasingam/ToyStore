import type { ReactNode } from "react";
import type { ProductArtKind } from "@/lib/products";

const INK = "#172033";
const CREAM = "#FFF9EE";
const CORAL = "#FF6B3D";
const SUN = "#FFD43B";
const COBALT = "#3155F5";
const MINT = "#8CE0C0";
const PINK = "#FF9DBC";
const DISPLAY_FONT = "'Bricolage Grotesque Variable', 'Trebuchet MS', sans-serif";

function renderArt(kind: ProductArtKind): ReactNode {
  switch (kind) {
    case "blocks":
      return (
        <>
          <ellipse cx="120" cy="180" rx="82" ry="10" fill={INK} opacity="0.12" stroke="none" />
          <rect x="38" y="96" width="66" height="66" rx="12" fill={CORAL} />
          <rect x="104" y="96" width="66" height="66" rx="12" fill={MINT} />
          <rect x="71" y="38" width="66" height="58" rx="12" fill={SUN} />
          <path d="M50 108 Q58 104 66 108" stroke={CREAM} strokeWidth="5" />
          <path d="M116 108 Q124 104 132 108" stroke={INK} strokeWidth="4" opacity="0.35" />
          <text x="71" y="142" textAnchor="middle" fontFamily={DISPLAY_FONT} fontSize="38" fontWeight="800" fill={CREAM} stroke="none">
            T
          </text>
          <text x="137" y="142" textAnchor="middle" fontFamily={DISPLAY_FONT} fontSize="38" fontWeight="800" fill={INK} stroke="none">
            O
          </text>
          <path d="M104 51l4.8 10.2 11.2 1.4-8.2 7.7 2.1 11-9.9-5.4-9.9 5.4 2.1-11-8.2-7.7 11.2-1.4L104 51z" fill={INK} stroke="none" />
          <path d="M44 44l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill={COBALT} stroke="none" />
          <path d="M202 66l2.5 6 6 2.5-6 2.5-2.5 6-2.5-6-6-2.5 6-2.5z" fill={CORAL} stroke="none" />
        </>
      );

    case "lab":
      return (
        <>
          <ellipse cx="120" cy="180" rx="80" ry="10" fill={INK} opacity="0.12" stroke="none" />
          <rect x="100" y="32" width="40" height="12" rx="6" fill={COBALT} />
          <path d="M108 44 H132 V80 L130 96 L180 156 Q190 172 170 175 H70 Q50 172 60 156 L110 96 L108 80 Z" fill={CREAM} />
          <path d="M99 136 L66 160 Q60 169 74 171 H166 Q180 169 174 160 L141 136 Q120 148 99 136 Z" fill={MINT} />
          <circle cx="105" cy="123" r="10" fill={CREAM} />
          <circle cx="133" cy="105" r="6" fill={CREAM} />
          <circle cx="88" cy="153" r="5" fill={CREAM} />
          <path d="M100 104 H140" stroke={INK} strokeWidth="3.5" opacity="0.25" />
          <circle cx="168" cy="56" r="9" fill={SUN} />
          <circle cx="186" cy="36" r="5.5" fill={CORAL} />
          <path d="M48 60l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill={COBALT} stroke="none" />
          <path d="M196 116l2.5 6 6 2.5-6 2.5-2.5 6-2.5-6-6-2.5 6-2.5z" fill={SUN} stroke="none" />
        </>
      );

    case "microscope":
      return (
        <>
          <ellipse cx="120" cy="180" rx="78" ry="10" fill={INK} opacity="0.12" stroke="none" />
          <rect x="54" y="154" width="132" height="20" rx="10" fill={COBALT} />
          <path d="M128 104 C178 108 184 134 164 158" fill="none" stroke={INK} strokeWidth="20" />
          <path d="M128 104 C178 108 184 134 164 158" fill="none" stroke={SUN} strokeWidth="11" />
          <rect x="90" y="26" width="60" height="18" rx="7" fill={CORAL} />
          <rect x="103" y="44" width="34" height="40" rx="5" fill={CREAM} />
          <path d="M104 60 H136" stroke={INK} strokeWidth="3.5" opacity="0.3" />
          <rect x="109" y="84" width="22" height="24" rx="5" fill={COBALT} />
          <rect x="104" y="106" width="32" height="9" rx="4" fill={MINT} />
          <rect x="64" y="122" width="80" height="13" rx="5" fill={MINT} />
          <path d="M144 122 V136 M104 135 V154" />
          <circle cx="159" cy="93" r="13" fill={SUN} />
          <path d="M159 85 V93" stroke={INK} strokeWidth="3.5" />
          <path d="M52 70l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill={CORAL} stroke="none" />
          <path d="M196 62l2.5 6 6 2.5-6 2.5-2.5 6-2.5-6-6-2.5 6-2.5z" fill={COBALT} stroke="none" />
        </>
      );

    case "racer":
      return (
        <>
          <ellipse cx="132" cy="174" rx="96" ry="10" fill={INK} opacity="0.12" stroke="none" />
          <path d="M18 100 H54 M26 118 H48 M10 136 H40" stroke={COBALT} strokeWidth="6" />
          <path d="M44 132 Q44 112 70 108 L94 78 Q102 66 122 66 L158 66 Q180 66 194 84 L204 104 L214 110 Q224 114 224 124 V134 Q224 146 212 146 H56 Q44 146 44 134 Z" fill={SUN} />
          <path d="M106 78 Q110 74 120 74 H154 Q170 74 180 88 L190 102 H94 Z" fill={COBALT} />
          <path d="M160 76 L169 84" stroke={CREAM} strokeWidth="4" opacity="0.7" />
          <path d="M76 120 H138" stroke={INK} strokeWidth="4" opacity="0.25" />
          <circle cx="170" cy="124" r="14" fill={CREAM} />
          <text x="170" y="131" textAnchor="middle" fontFamily={DISPLAY_FONT} fontSize="18" fontWeight="800" fill={INK} stroke="none">
            7
          </text>
          <circle cx="75" cy="148" r="21" fill={INK} />
          <circle cx="75" cy="148" r="8" fill={CREAM} stroke="none" />
          <circle cx="194" cy="148" r="21" fill={INK} />
          <circle cx="194" cy="148" r="8" fill={CREAM} stroke="none" />
          <circle cx="219" cy="122" r="5" fill={CORAL} />
          <path d="M202 44l3.5 8 8 3.5-8 3.5-3.5 8-3.5-8-8-3.5 8-3.5z" fill={CORAL} stroke="none" />
        </>
      );

    case "copter":
      return (
        <>
          <ellipse cx="122" cy="174" rx="78" ry="9" fill={INK} opacity="0.12" stroke="none" />
          <path d="M42 96 L98 84 L102 106 L48 118 Z" fill={CORAL} />
          <path d="M44 86 L44 124" stroke={INK} strokeWidth="6" />
          <path d="M126 48 V42" stroke={INK} strokeWidth="7" />
          <path d="M50 36 H196" stroke={INK} strokeWidth="8" />
          <path d="M62 36 H182" stroke={SUN} strokeWidth="3" />
          <circle cx="124" cy="40" r="10" fill={SUN} />
          <ellipse cx="128" cy="98" rx="66" ry="42" fill={CORAL} />
          <ellipse cx="88" cy="88" rx="27" ry="21" fill={SUN} />
          <path d="M76 82 Q84 76 94 78" stroke={CREAM} strokeWidth="4" />
          <path d="M100 138 Q98 162 108 162 H164 Q174 162 172 144" fill="none" stroke={INK} strokeWidth="6" />
          <path d="M120 140 L114 162 M152 138 L158 162" stroke={INK} strokeWidth="6" />
          <circle cx="196" cy="64" r="7" fill={MINT} stroke="none" />
          <circle cx="48" cy="54" r="4" fill={COBALT} stroke="none" />
          <path d="M204 118l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill={SUN} stroke="none" />
        </>
      );

    case "bunny":
      return (
        <>
          <ellipse cx="120" cy="182" rx="70" ry="9" fill={INK} opacity="0.12" stroke="none" />
          <g transform="rotate(-11 98 58)">
            <ellipse cx="98" cy="58" rx="16" ry="48" fill={CREAM} />
            <ellipse cx="98" cy="62" rx="7" ry="30" fill={PINK} stroke="none" />
          </g>
          <g transform="rotate(11 144 56)">
            <ellipse cx="144" cy="56" rx="16" ry="48" fill={CREAM} />
            <ellipse cx="144" cy="60" rx="7" ry="30" fill={PINK} stroke="none" />
          </g>
          <ellipse cx="121" cy="158" rx="48" ry="40" fill={CREAM} />
          <ellipse cx="80" cy="154" rx="13" ry="24" transform="rotate(18 80 154)" fill={CREAM} />
          <ellipse cx="162" cy="154" rx="13" ry="24" transform="rotate(-18 162 154)" fill={CREAM} />
          <ellipse cx="97" cy="178" rx="21" ry="12" fill={CREAM} />
          <ellipse cx="145" cy="178" rx="21" ry="12" fill={CREAM} />
          <path d="M120 100 L94 86 Q86 102 94 116 Z" fill={CORAL} />
          <path d="M124 100 L150 86 Q158 102 150 116 Z" fill={CORAL} />
          <circle cx="122" cy="101" r="9" fill={SUN} />
          <rect x="65" y="86" width="112" height="86" rx="45" fill={CREAM} />
          <circle cx="96" cy="126" r="5" fill={INK} stroke="none" />
          <circle cx="146" cy="126" r="5" fill={INK} stroke="none" />
          <path d="M118 138 Q122 134 126 138 Q124 144 122 144 Q120 144 118 138 Z" fill={CORAL} stroke="none" />
          <path d="M122 144 Q118 151 111 147 M122 144 Q126 151 133 147" fill="none" strokeWidth="3.5" />
          <circle cx="82" cy="140" r="8" fill={PINK} opacity="0.6" stroke="none" />
          <circle cx="160" cy="140" r="8" fill={PINK} opacity="0.6" stroke="none" />
          <path d="M34 66l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill={SUN} stroke="none" />
          <path d="M204 110l2.5 6 6 2.5-6 2.5-2.5 6-2.5-6-6-2.5 6-2.5z" fill={COBALT} stroke="none" />
        </>
      );

    case "dino":
      return (
        <>
          <ellipse cx="120" cy="180" rx="88" ry="10" fill={INK} opacity="0.12" stroke="none" />
          <path d="M76 140 Q42 138 22 104 Q30 154 74 168 Z" fill={MINT} />
          <path d="M154 132 Q156 84 184 64 Q196 52 212 58 Q228 66 224 84 Q222 98 202 98 Q184 98 184 132 Z" fill={MINT} />
          <path d="M172 80 L178 60 L188 72 L194 52 L204 66" fill={CORAL} />
          <rect x="68" y="104" width="110" height="66" rx="33" fill={MINT} />
          <ellipse cx="128" cy="146" rx="42" ry="26" fill={SUN} />
          <circle cx="132" cy="146" r="5" fill={MINT} stroke="none" />
          <circle cx="148" cy="157" r="4" fill={MINT} stroke="none" />
          <rect x="84" y="150" width="24" height="26" rx="10" fill={MINT} />
          <rect x="140" y="150" width="24" height="26" rx="10" fill={MINT} />
          <circle cx="206" cy="78" r="4.5" fill={INK} stroke="none" />
          <path d="M214 90 Q220 93 225 89" fill="none" strokeWidth="3.5" />
          <circle cx="196" cy="88" r="6" fill={PINK} opacity="0.6" stroke="none" />
          <path d="M88 116 Q96 110 104 116 M116 106 Q124 100 132 106" fill="none" stroke={INK} strokeWidth="3.5" opacity="0.35" />
          <path d="M46 58l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill={SUN} stroke="none" />
          <path d="M170 32l2.5 6 6 2.5-6 2.5-2.5 6-2.5-6-6-2.5 6-2.5z" fill={CORAL} stroke="none" />
        </>
      );

    case "puzzle":
      return (
        <>
          <ellipse cx="120" cy="182" rx="82" ry="9" fill={INK} opacity="0.12" stroke="none" />
          <g transform="rotate(-14 60 66)">
            <path d="M42 44 H72 C72 34 86 34 86 44 H100 V68 C110 68 110 84 100 84 V96 H42 Z" fill={COBALT} />
          </g>
          <g transform="rotate(16 186 152)">
            <path d="M164 128 H194 C194 118 208 118 208 128 H214 V160 H192 C192 150 178 150 178 160 H164 V150 C154 150 154 138 164 138 Z" fill={CORAL} />
          </g>
          <path d="M68 40 H124 C124 22 150 22 150 40 H172 V102 C190 102 190 130 172 130 V166 H112 C112 148 86 148 86 166 H68 V130 C50 130 50 102 68 102 Z" fill={SUN} />
          <path d="M68 102 H172 M86 130 H172" stroke={INK} strokeWidth="3" opacity="0.18" />
          <path d="M104 138 L118 112 L132 138 Z" fill={MINT} strokeWidth="3.5" />
          <path d="M118 122 L108 138 H128 Z" fill="#4BC59A" strokeWidth="3" />
          <rect x="113" y="138" width="10" height="14" rx="3" fill="#B46B3C" strokeWidth="3.5" />
          <circle cx="96" cy="86" r="5" fill={CREAM} strokeWidth="3" />
          <path d="M150 74l3 6 6 3-6 3-3 6-3-6-6-3 6-3z" fill={COBALT} stroke="none" />
          <path d="M44 166l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill={COBALT} stroke="none" />
          <path d="M204 52l2.5 6 6 2.5-6 2.5-2.5 6-2.5-6-6-2.5 6-2.5z" fill={SUN} stroke="none" />
        </>
      );

    case "maze":
      return (
        <>
          <ellipse cx="116" cy="184" rx="76" ry="9" fill={INK} opacity="0.12" stroke="none" />
          <rect x="40" y="24" width="148" height="150" rx="24" fill={COBALT} />
          <rect x="56" y="40" width="116" height="118" rx="14" fill={CREAM} strokeWidth="3.5" />
          <path d="M78 62 H150 V92 H98 V124 H164 V146" fill="none" stroke={MINT} strokeWidth="14" />
          <path d="M78 62 H150 V92 H98 V124 H164 V146" fill="none" stroke={INK} strokeWidth="3" strokeDasharray="2 9" opacity="0.5" />
          <path d="M150 62 V80 M98 104 V124" fill="none" stroke={CORAL} strokeWidth="8" />
          <circle cx="78" cy="62" r="10" fill={CORAL} strokeWidth="3.5" />
          <path d="M164 136l4 8 9 1-6.5 6 1.5 9-8-4.5-8 4.5 1.5-9-6.5-6 9-1z" fill={SUN} strokeWidth="3.5" />
          <path d="M196 28 L170 60" stroke={INK} strokeWidth="7" />
          <circle cx="167" cy="63" r="10" fill={CORAL} />
          <path d="M28 76l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill={SUN} stroke="none" />
          <path d="M208 118l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill={CORAL} stroke="none" />
        </>
      );

    case "hopper":
      return (
        <>
          <ellipse cx="120" cy="184" rx="70" ry="9" fill={INK} opacity="0.12" stroke="none" />
          <path d="M84 70 Q84 24 120 24 Q156 24 156 70" fill="none" stroke={INK} strokeWidth="17" />
          <path d="M84 70 Q84 24 120 24 Q156 24 156 70" fill="none" stroke={MINT} strokeWidth="8" />
          <circle cx="58" cy="114" r="62" fill={SUN} />
          <path d="M57 133 A64 64 0 0 0 183 133 Q120 160 57 133 Z" fill={CORAL} />
          <path d="M78 86 Q86 74 100 72" fill="none" stroke={CREAM} strokeWidth="6" />
          <path d="M120 88l7.5 15 16.5 2.4-12 11.6 2.9 16.5-14.9-7.9-14.9 7.9 2.9-16.5-12-11.6 16.5-2.4L120 88z" fill={CREAM} strokeWidth="3.5" />
          <path d="M206 54l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill={COBALT} stroke="none" />
          <path d="M28 54l2.5 6 6 2.5-6 2.5-2.5 6-2.5-6-6-2.5 6-2.5z" fill={CORAL} stroke="none" />
        </>
      );

    case "kite":
      return (
        <>
          <path d="M26 74 Q46 60 64 74 T102 74" fill="none" stroke={INK} strokeWidth="3.5" opacity="0.3" />
          <path d="M14 104 Q34 90 52 104 T86 104" fill="none" stroke={INK} strokeWidth="3.5" opacity="0.2" />
          <path d="M124 28 L186 86 L120 150 L58 90 Z" fill={SUN} />
          <path d="M124 28 L58 90 L120 88 Z" fill={CORAL} />
          <path d="M186 86 L120 150 L120 88 Z" fill={COBALT} />
          <path d="M124 28 V88 M58 90 L120 88 L186 86 M120 88 V150" fill="none" strokeWidth="4" />
          <path d="M120 152 Q104 168 130 174 Q150 179 142 190" fill="none" strokeWidth="4" />
          <path d="M110 166 L100 160 L104 174 Z" fill={CORAL} strokeWidth="3" />
          <path d="M124 176 L138 172 L132 184 Z" fill={SUN} strokeWidth="3" />
          <path d="M118 50l2.5 6 6 2.5-6 2.5-2.5 6-2.5-6-6-2.5 6-2.5z" fill={CREAM} stroke="none" />
          <circle cx="44" cy="146" r="5" fill={COBALT} stroke="none" />
          <circle cx="200" cy="52" r="6" fill={MINT} stroke="none" />
        </>
      );

    case "watering":
      return (
        <>
          <ellipse cx="120" cy="182" rx="88" ry="9" fill={INK} opacity="0.12" stroke="none" />
          <path d="M92 88 Q92 48 126 48 Q154 48 154 88" fill="none" stroke={INK} strokeWidth="14" />
          <path d="M92 88 Q92 48 126 48 Q154 48 154 88" fill="none" stroke={COBALT} strokeWidth="6" />
          <rect x="62" y="86" width="86" height="72" rx="16" fill={COBALT} />
          <path d="M146 108 L198 64 L210 78 L154 130 Z" fill={COBALT} />
          <ellipse cx="207" cy="68" rx="15" ry="21" transform="rotate(38 207 68)" fill={SUN} />
          <circle cx="205" cy="62" r="2.5" fill={INK} stroke="none" />
          <circle cx="214" cy="72" r="2.5" fill={INK} stroke="none" />
          <circle cx="198" cy="72" r="2.5" fill={INK} stroke="none" />
          <path d="M78 104 Q86 98 94 104" fill="none" stroke={CREAM} strokeWidth="5" opacity="0.7" />
          <path d="M105 112l5 10 11 1.6-8 7.8 1.9 11-9.9-5.2-9.9 5.2 1.9-11-8-7.8 11-1.6 5-10z" fill={SUN} strokeWidth="3.5" />
          <path d="M114 56 Q110 46 118 42" fill="none" stroke={MINT} strokeWidth="6" />
          <circle cx="140" cy="44" r="5" fill={MINT} stroke="none" />
          <circle cx="146" cy="58" r="4" fill={MINT} stroke="none" />
          <path d="M28 158 H56 L52 182 H32 Z" fill={CORAL} />
          <path d="M42 158 Q40 140 28 132 M42 158 Q44 138 58 130 M42 146 Q30 146 24 150" fill="none" stroke={MINT} strokeWidth="6" />
          <path d="M34 100l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill={SUN} stroke="none" />
        </>
      );

    case "cards":
      return (
        <>
          <ellipse cx="120" cy="180" rx="78" ry="9" fill={INK} opacity="0.12" stroke="none" />
          <g transform="rotate(-17 82 102)">
            <rect x="46" y="46" width="72" height="108" rx="10" fill={MINT} />
          </g>
          <g transform="rotate(17 160 102)">
            <rect x="122" y="46" width="72" height="108" rx="10" fill={SUN} />
          </g>
          <rect x="82" y="44" width="78" height="112" rx="11" fill={CREAM} />
          <path d="M96 60l20-14 22 14v14H96Z" fill={SUN} strokeWidth="3.5" />
          <path d="M100 74h34" stroke={CORAL} strokeWidth="5" />
          <circle cx="110" cy="112" r="8" fill={COBALT} strokeWidth="3.5" />
          <circle cx="126" cy="108" r="11" fill={CORAL} strokeWidth="3.5" />
          <circle cx="142" cy="112" r="8" fill={COBALT} strokeWidth="3.5" />
          <path d="M110 118 L102 128 M118 116 L114 132 M132 116 L128 132 M142 118 L148 128 M104 104 L96 96 M126 97 L124 86 M146 104 L154 96" fill="none" strokeWidth="3.5" />
          <path d="M122 98 Q118 88 112 90 M128 98 Q132 86 140 90" fill="none" strokeWidth="3.5" />
          <path d="M111 78 L110 88 M138 78 L139 88" fill="none" strokeWidth="3.5" />
          <path d="M44 66l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill={CORAL} stroke="none" />
          <path d="M198 118l2.5 6 6 2.5-6 2.5-2.5 6-2.5-6-6-2.5 6-2.5z" fill={COBALT} stroke="none" />
        </>
      );

    case "llama":
      return (
        <>
          <ellipse cx="120" cy="180" rx="74" ry="9" fill={INK} opacity="0.12" stroke="none" />
          <g transform="rotate(-3 120 158)">
            <rect x="73" y="146" width="94" height="28" rx="11" fill={CORAL} />
          </g>
          <g transform="rotate(4 120 134)">
            <rect x="79" y="122" width="82" height="27" rx="11" fill={SUN} />
          </g>
          <g transform="rotate(-5 120 110)">
            <rect x="77" y="98" width="86" height="27" rx="11" fill={MINT} />
          </g>
          <ellipse cx="88" cy="38" rx="10" ry="24" transform="rotate(-12 88 38)" fill={CREAM} />
          <ellipse cx="88" cy="40" rx="4.5" ry="14" transform="rotate(-12 88 40)" fill={PINK} stroke="none" />
          <ellipse cx="154" cy="38" rx="10" ry="24" transform="rotate(12 154 38)" fill={CREAM} />
          <ellipse cx="154" cy="40" rx="4.5" ry="14" transform="rotate(12 154 40)" fill={PINK} stroke="none" />
          <ellipse cx="121" cy="68" rx="48" ry="40" fill={CREAM} />
          <path d="M110 30 Q120 22 128 30 Q132 38 124 36 Q118 34 116 40" fill={CREAM} strokeWidth="3.5" />
          <ellipse cx="121" cy="84" rx="25" ry="17" fill={PINK} strokeWidth="3.5" />
          <circle cx="100" cy="62" r="5" fill={INK} stroke="none" />
          <circle cx="142" cy="62" r="5" fill={INK} stroke="none" />
          <path d="M112 82 Q121 76 130 82 M121 82 V88 M121 88 Q115 94 110 90 M121 88 Q127 94 132 90" fill="none" strokeWidth="3.5" />
          <circle cx="90" cy="78" r="6" fill={PINK} opacity="0.6" stroke="none" />
          <circle cx="152" cy="78" r="6" fill={PINK} opacity="0.6" stroke="none" />
          <path d="M36 110l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill={SUN} stroke="none" />
          <path d="M202 94l2.5 6 6 2.5-6 2.5-2.5 6-2.5-6-6-2.5 6-2.5z" fill={CORAL} stroke="none" />
        </>
      );

    case "doodle":
      return (
        <>
          <ellipse cx="120" cy="180" rx="82" ry="9" fill={INK} opacity="0.12" stroke="none" />
          <g transform="rotate(-5 108 100)">
            <rect x="46" y="36" width="120" height="126" rx="12" fill={CREAM} />
            <path d="M144 36 L166 58 H144 Z" fill={SUN} strokeWidth="3.5" />
            <circle cx="84" cy="76" r="12" fill={SUN} strokeWidth="3.5" />
            <path d="M84 56 V60 M84 92 V96 M64 76 H68 M100 76 H104 M70 62 L73 65 M95 87 L98 90 M98 62 L95 65 M73 87 L70 90" fill="none" strokeWidth="4" />
            <path d="M114 70 Q122 62 130 70 T146 70" fill="none" stroke={CORAL} strokeWidth="5" />
            <path d="M66 116 Q80 100 94 116 T122 116 T148 116" fill="none" stroke={COBALT} strokeWidth="5" />
            <path d="M70 138 H130 M70 148 H108" fill="none" stroke={INK} strokeWidth="4" opacity="0.3" />
          </g>
          <path d="M154 150 L188 62 L202 68 L168 156 L146 166 Z" fill={SUN} />
          <path d="M146 166 L154 150 L162 153 Z" fill={CREAM} />
          <path d="M153 156 L156 157.5" strokeWidth="4" />
          <path d="M188 62 L202 68" strokeWidth="4" />
          <rect x="172" y="136" width="46" height="46" rx="10" fill={COBALT} />
          <circle cx="186" cy="150" r="4" fill={CREAM} stroke="none" />
          <circle cx="204" cy="168" r="4" fill={CREAM} stroke="none" />
          <circle cx="204" cy="150" r="4" fill={SUN} stroke="none" />
          <path d="M38 54l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill={CORAL} stroke="none" />
        </>
      );
  }
}

export function ProductArt({
  kind,
  className,
}: {
  kind: ProductArtKind;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 240 200"
      className={className}
      aria-hidden="true"
      focusable="false"
      xmlns="http://www.w3.org/2000/svg"
    >
      <g stroke={INK} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
        {renderArt(kind)}
      </g>
    </svg>
  );
}
