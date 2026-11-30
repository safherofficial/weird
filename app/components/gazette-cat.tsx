import { useId, type CSSProperties } from "react";

export type GazetteCatVariant = "editor" | "shill" | "professor" | "bagholder";

type GazetteCatProps = {
  variant: GazetteCatVariant;
  className?: string;
  size?: number;
};

const profiles: Record<GazetteCatVariant, { label: string; coat: string; shadow: string; accent: string }> = {
  editor: { label: "The Editor", coat: "#e5d6b7", shadow: "#8e7958", accent: "#b6ff65" },
  shill: { label: "Mr. Shill", coat: "#c9a477", shadow: "#765438", accent: "#ffc46b" },
  professor: { label: "Professor Rug", coat: "#d8d1c0", shadow: "#827c70", accent: "#81d6e8" },
  bagholder: { label: "The Bagholder", coat: "#b7b3a5", shadow: "#696a61", accent: "#ff7770" },
};

export default function GazetteCat({ variant, className = "", size = 360 }: GazetteCatProps) {
  const profile = profiles[variant];
  const instanceId = useId().replace(/:/g, "");
  const prefix = "gazette-cat-" + variant + "-" + instanceId;

  return (
    <svg
      className={"gazette-cat " + className}
      width={size}
      height={size}
      viewBox="0 0 360 360"
      role="img"
      aria-label={profile.label + ", a round cartoon cat from the WEIRD newsroom"}
      style={{ "--cat-coat": profile.coat, "--cat-shadow": profile.shadow, "--cat-accent": profile.accent } as CSSProperties}
    >
      <defs>
        <radialGradient id={prefix + "-fur"} cx="34%" cy="24%" r="78%">
          <stop offset="0%" stopColor="#fff8e6" />
          <stop offset="48%" stopColor="var(--cat-coat)" />
          <stop offset="100%" stopColor="var(--cat-shadow)" />
        </radialGradient>
        <radialGradient id={prefix + "-belly"} cx="35%" cy="18%" r="82%">
          <stop offset="0%" stopColor="#fff5df" />
          <stop offset="100%" stopColor="#b9a98c" />
        </radialGradient>
        <radialGradient id={prefix + "-cheek"} cx="42%" cy="30%" r="85%">
          <stop offset="0%" stopColor="#f8a9a0" stopOpacity=".84" />
          <stop offset="100%" stopColor="#d97875" stopOpacity=".04" />
        </radialGradient>
        <linearGradient id={prefix + "-jacket"} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#485443" />
          <stop offset="52%" stopColor="#202b21" />
          <stop offset="100%" stopColor="#0d140f" />
        </linearGradient>
        <linearGradient id={prefix + "-ear"} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#d98f91" />
          <stop offset="100%" stopColor="#9b535c" />
        </linearGradient>
        <filter id={prefix + "-shadow"} x="-40%" y="-40%" width="180%" height="190%">
          <feDropShadow dx="0" dy="13" stdDeviation="10" floodColor="#000000" floodOpacity=".42" />
        </filter>
      </defs>

      <ellipse cx="181" cy="327" rx="112" ry="17" fill="#000" opacity=".34" />
      <g filter={"url(#" + prefix + "-shadow)"}>
        <path d="M253 253 C317 239 328 292 289 305 C271 311 255 302 256 289" fill="none" stroke="var(--cat-shadow)" strokeWidth="26" strokeLinecap="round" />
        <path d="M252 248 C306 239 315 279 287 289" fill="none" stroke="var(--cat-coat)" strokeWidth="17" strokeLinecap="round" />
        <path d="M84 299 C70 261 82 219 119 207 C152 194 226 198 255 223 C285 249 285 301 256 318 C229 335 118 334 84 299Z" fill={"url(#" + prefix + "-fur)"} />
        <path d="M119 275 C135 253 222 250 246 276 C260 292 247 316 225 321 C184 330 122 320 113 302Z" fill={"url(#" + prefix + "-belly)"} opacity=".84" />
        <ellipse cx="111" cy="305" rx="28" ry="19" fill={"url(#" + prefix + "-fur)"} />
        <ellipse cx="241" cy="305" rx="28" ry="19" fill={"url(#" + prefix + "-fur)"} />

        <path d="M81 117 L91 39 Q96 13 119 38 L158 83Z" fill={"url(#" + prefix + "-fur)"} stroke="var(--cat-shadow)" strokeWidth="5" strokeLinejoin="round" />
        <path d="M222 83 L257 37 Q278 17 283 47 L284 124Z" fill={"url(#" + prefix + "-fur)"} stroke="var(--cat-shadow)" strokeWidth="5" strokeLinejoin="round" />
        <path d="M104 92 L112 53 Q115 44 124 55 L145 83Z" fill={"url(#" + prefix + "-ear)"} />
        <path d="M238 82 L263 51 Q271 42 273 57 L275 97Z" fill={"url(#" + prefix + "-ear)"} />

        <ellipse cx="181" cy="155" rx="116" ry="108" fill={"url(#" + prefix + "-fur)"} stroke="var(--cat-shadow)" strokeWidth="5" />
        <ellipse cx="111" cy="189" rx="29" ry="20" fill={"url(#" + prefix + "-cheek)"} />
        <ellipse cx="249" cy="189" rx="29" ry="20" fill={"url(#" + prefix + "-cheek)"} />
        <path d="M100 121 C114 65 169 44 222 70" fill="none" stroke="#fff9e9" strokeWidth="10" strokeLinecap="round" opacity=".4" />
        <path d="M77 174 C68 155 73 125 86 110" fill="none" stroke="#fff9e9" strokeWidth="5" strokeLinecap="round" opacity=".3" />

        <path d="M126 143 C138 126 158 126 167 144 C174 166 160 188 143 185 C128 182 117 163 126 143Z" fill="#faf6e9" />
        <path d="M194 144 C205 126 227 128 236 146 C243 166 229 185 211 185 C195 183 185 161 194 144Z" fill="#faf6e9" />
        <ellipse cx="150" cy="157" rx="9" ry="14" fill="#243b2b" />
        <ellipse cx="215" cy="157" rx="9" ry="14" fill="#243b2b" />
        <ellipse cx="153" cy="151" rx="3" ry="4" fill="#fff" />
        <ellipse cx="218" cy="151" rx="3" ry="4" fill="#fff" />
        <path d="M122 126 Q145 114 163 127" fill="none" stroke="#6c5744" strokeWidth="6" strokeLinecap="round" />
        <path d="M194 127 Q215 113 238 130" fill="none" stroke="#6c5744" strokeWidth="6" strokeLinecap="round" />

        <path d="M169 185 Q181 173 194 185 Q191 199 181 200 Q171 199 169 185Z" fill="#a65c68" />
        <path d="M181 199 Q174 213 161 213 M181 199 Q188 213 201 213" fill="none" stroke="#6f4a45" strokeWidth="4" strokeLinecap="round" />
        <path d="M115 198 L64 189 M116 207 L65 213 M247 198 L296 187 M246 207 L297 214" fill="none" stroke="#8c7c67" strokeWidth="3" strokeLinecap="round" opacity=".8" />
      </g>

      {variant === "editor" && (
        <g>
          <path d="M139 245 L181 278 L223 245 L236 304 Q182 330 127 304Z" fill={"url(#" + prefix + "-jacket)"} stroke="#0a100b" strokeWidth="4" />
          <path d="M157 245 L181 274 L205 245 L193 239 L181 250 L169 239Z" fill="#f3edda" />
          <path d="M181 260 L195 278 L181 307 L167 278Z" fill="var(--cat-accent)" />
          <circle cx="181" cy="282" r="4" fill="#263326" />
          <path d="M84 67 Q107 30 157 40 L169 66 Q127 56 94 83Z" fill="#242a20" />
          <path d="M82 75 Q126 59 170 74" fill="none" stroke="#b6ff65" strokeWidth="5" strokeLinecap="round" />
          <path d="M262 226 L286 202" stroke="#e6d7b9" strokeWidth="9" strokeLinecap="round" />
          <path d="M275 209 L290 194" stroke="#b6ff65" strokeWidth="4" strokeLinecap="round" />
        </g>
      )}

      {variant === "shill" && (
        <g>
          <path d="M115 143 Q138 119 164 141 L159 166 Q137 178 119 162Z M196 141 Q222 119 243 143 L238 164 Q216 179 198 165Z" fill="#171c17" stroke="var(--cat-accent)" strokeWidth="7" />
          <path d="M163 146 Q181 132 198 146" fill="none" stroke="var(--cat-accent)" strokeWidth="6" />
          <path d="M108 232 Q181 280 253 232" fill="none" stroke="#c89b3f" strokeWidth="7" strokeLinecap="round" />
          <path d="M181 266 L181 284" stroke="#c89b3f" strokeWidth="7" strokeLinecap="round" />
          <path d="M181 284 L168 294 L181 308 L194 294Z" fill="#e2bb65" stroke="#8c672a" strokeWidth="3" />
          <path d="M140 245 L181 270 L222 245 L236 304 Q182 328 127 304Z" fill="#293126" stroke="#101710" strokeWidth="4" />
          <path d="M181 262 L194 279 L181 303 L168 279Z" fill="#c99b4d" />
          <path d="M85 70 Q112 36 160 53" fill="none" stroke="#6b4c29" strokeWidth="9" strokeLinecap="round" />
        </g>
      )}

      {variant === "professor" && (
        <g>
          <circle cx="146" cy="156" r="29" fill="none" stroke="#343e37" strokeWidth="5" />
          <circle cx="217" cy="156" r="29" fill="none" stroke="#343e37" strokeWidth="5" />
          <path d="M175 154 Q181 145 188 154" fill="none" stroke="#343e37" strokeWidth="5" />
          <path d="M153 243 L181 268 L209 243 L233 303 Q181 329 129 303Z" fill="#31404a" stroke="#111a20" strokeWidth="4" />
          <path d="M164 247 L181 263 L198 247 L189 238 L181 246 L173 238Z" fill="#f4eddd" />
          <path d="M181 258 L191 270 L181 286 L171 270Z" fill="var(--cat-accent)" />
          <path d="M91 85 Q120 36 177 55" fill="none" stroke="#f4eddd" strokeWidth="6" strokeLinecap="round" opacity=".55" />
          <path d="M245 68 Q270 48 278 75" fill="none" stroke="#f4eddd" strokeWidth="5" strokeLinecap="round" opacity=".6" />
        </g>
      )}

      {variant === "bagholder" && (
        <g>
          <path d="M91 107 Q93 44 178 41 Q272 46 270 113 L251 137 Q181 102 110 137Z" fill="#353c36" stroke="#151b17" strokeWidth="5" />
          <path d="M101 104 Q181 72 260 104" fill="none" stroke="#ff7770" strokeWidth="6" strokeLinecap="round" />
          <path d="M139 249 L181 270 L223 249 L242 308 Q181 337 119 308Z" fill="#50554c" stroke="#20251f" strokeWidth="4" />
          <path d="M158 251 L181 272 L204 251 L193 240 L181 250 L169 240Z" fill="#c2c1b6" />
          <path d="M181 266 L192 281 L181 300 L170 281Z" fill="var(--cat-accent)" />
          <rect x="232" y="257" width="57" height="48" rx="8" fill="#bcb7a4" stroke="#6f6d63" strokeWidth="4" transform="rotate(10 232 257)" />
          <path d="M245 269 L276 275" stroke="#777469" strokeWidth="4" strokeLinecap="round" />
          <path d="M245 282 L273 287" stroke="#777469" strokeWidth="4" strokeLinecap="round" />
          <path d="M133 174 Q144 188 155 174" fill="none" stroke="#ff7770" strokeWidth="4" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
}
