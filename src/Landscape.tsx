export default function Landscape() {
  return (
    <svg
      viewBox="0 0 460 320"
      preserveAspectRatio="xMidYMid slice"
      width="100%"
      height="100%"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="trail-sky" x2="0" y2="1">
          <stop stopColor="#202226" />
          <stop offset=".65" stopColor="#626878" />
          <stop offset="1" stopColor="#afb5c5" />
        </linearGradient>
        <linearGradient id="trail-fade">
          <stop stopColor="#202226" />
          <stop offset=".13" stopColor="#202226" stopOpacity=".8" />
          <stop offset=".44" stopColor="#202226" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="trail-sun" x2=".3" y2="1">
          <stop stopColor="#fff2ba" />
          <stop offset="1" stopColor="#f5cd76" />
        </linearGradient>
        <path
          id="trail-fir"
          d="M0 0l-4 15 2-1-6 13 4-2-7 16 5-2-9 18 12-3v11h5V54l12 3-9-18 6 2-7-16 4 2-6-13 2 1Z"
        />
      </defs>
      <rect width="460" height="320" fill="url(#trail-sky)" />
      <circle cx="268" cy="114" r="88" fill="url(#trail-sun)" />
      <g fill="#ffefbd" opacity=".68" className="trail-clouds">
        <path d="M66 88h152l-28-3-12-6-15 3-10-1-18 4zm224-26h121l-37-3-12-4-9 1-9 3zm14 13h72l-16-2h-31zM92 99h103l-40-2z" />
      </g>
      <path
        fill="#979fb0"
        d="M0 153l91-46 25 13 40-24 32 23 13-6 49 27 64-34 10 2 49-32 27 19 11-5 49 32v109H0Z"
      />
      <path
        fill="#dddce2"
        d="m293 117 21-11 10 2 49-32 27 19-25-10-13 13 2-8-32 24 7-10-16 9-9-4zm-177 3 40-24 32 23-29-14-12 10 4-10z"
      />
      <path
        fill="#79839b"
        d="M0 141l80-18 45 17 67-31 48 33 49 19 50-24 94-55 27 12v143H0Z"
      />
      <path
        fill="#b5bbca"
        d="m339 137 94-55 27 12-25-4-18 24 3-14-34 25 2-9z"
      />
      <path
        fill="#535d72"
        d="m0 158 111-50 55 23 34 23 83 17 51-16 49-24 19 1 58-26v139H0Z"
      />
      <path
        fill="#3a4355"
        d="m0 174 111-31 52 12 55 22 88 11 46-13 63-33 45-12v113H0Z"
      />
      <g fill="#2c3445">
        <use href="#trail-fir" transform="translate(357 151) scale(.55)" />
        <use href="#trail-fir" transform="translate(368 137) scale(.82)" />
        <use href="#trail-fir" transform="translate(381 142) scale(.67)" />
        <use href="#trail-fir" transform="translate(398 114) scale(1.1)" />
        <use href="#trail-fir" transform="translate(413 131) scale(.73)" />
        <use href="#trail-fir" transform="translate(435 96) scale(1.3)" />
        <path d="M0 181q197 52 333 8l127-44v94H0Z" />
      </g>
      <g fill="#1b2230">
        <use href="#trail-fir" transform="translate(141 149) scale(1.1)" />
        <use href="#trail-fir" transform="translate(119 115) scale(1.6)" />
        <use href="#trail-fir" transform="translate(402 158) scale(.84)" />
        <use href="#trail-fir" transform="translate(426 135) scale(1.1)" />
        <use href="#trail-fir" transform="translate(453 78) scale(2)" />
        <path d="M0 208q183 27 460-24v136H0Z" />
      </g>
      <path fill="#474c5a" d="M460 188Q125 212 25 320h435V208q-290 39 0-20" />
      <path fill="#303542" d="M460 194Q190 229 165 320h295v-93q-306 7 0-33" />
      <path
        fill="#d7d9de"
        d="M460 189Q166 216 63 320H49q116-108 411-131m0 6Q191 234 211 320h-11q-12-88 260-125m0 8q-269 53-37 117h-35q-202-65 72-117"
      />
      <ellipse cx="208" cy="287" rx="114" ry="6" fill="#152019" opacity=".74" />
      <g fill="#ff554d">
        <path d="M50 171l130-2-12 3zm17-14 92-2-11 2zm52-21 66-2-5 2zm-71 97 87-3-11 3zm79 21 98-2-8 2z" />
      </g>

      {/* Trailing leg */}
      <path
        fill="#a45335"
        d="m188 170 30 19-43 36q-8 9-21 4l-57-19 4-16 51 7q6 1 10-6z"
      />
      <path
        fill="#6e3429"
        d="m186 177 32 12-43 36q-8 9-21 4l-57-19 2-6 59 14q6 1 9-4l-16-6 12-4z"
      />
      <path fill="#f7f3d9" d="m94 193 26 3-5 20-23-8z" />
      <path fill="#212622" d="m113 196 3 1-5 17-3-1z" />
      <path
        fill="#cf2632"
        d="M104 194q-11 5-6 16l-13 8-10 15q-10 9-11-3l17-42 8-4z"
      />
      <path
        fill="#191f1b"
        d="m100 190-9 10-12 7 6-16 7-5zm-13 23 6-9 3 4-3 4z"
      />
      <path
        fill="#fff6d4"
        d="m87 184-18 44q-2 5 2 7-13 5-8-11l15-38q2-5 9-2Z"
      />
      {/* Far arm */}
      <path
        fill="#b45e39"
        d="m257 94 35 33 20-14 5-10 6-3 9 2 4 6-4 7-13 4-22 24q-8 7-15 2l-36-23Z"
      />
      <path fill="#773426" d="m253 112 36 27 28-19-20 23q-8 7-15 2l-36-23z" />
      <path
        fill="#ffb474"
        d="m286 121 6 6 20-14 5-10 6-3 9 2-12 2-6 11-21 16Z"
      />
      <path fill="#171e1a" d="m304 117 6-4 8 9-5 6z" />
      {/* Neck, face and hair */}
      <path fill="#d97647" d="m260 64 21 12-20 25-18-11z" />
      <path fill="#80382a" d="m261 69 18 14-13 10z" />
      <path
        fill="#ef925b"
        d="m255 55 21-9 15 9-1 11 3 8-5 1-4 10q-2 5-9 2l-11-7-8-12Z"
      />
      <path fill="#ffbf7d" d="m291 55-1 11 3 8-5 1-3 8-1-14 4-10Z" />
      <path
        fill="#191e1b"
        d="M256 73q-14-8-9-19-9-5 2-11-1-10 11-7 6-8 15-2 12-3 15 6 13 3 5 16-8 6-22-1l-5 12-4-1-2 6Z"
      />
      <path fill="#3c4537" d="M247 50q7-10 14-8l7-5 13 3-9 2-5 5z" />
      <path fill="#de7947" d="M267 68q-10-10-8 1 3 7 8 4Z" />
      <path
        fill="#171d1a"
        d="m280 64 9 1-1 2-8-1zm3 4h4l-2 2zm-3 10 7-1-1 2z"
      />
      {/* Singlet */}
      <path
        fill="#cf2632"
        d="M246 84q9 10 19 8l7 14q4 11-10 24l-27 31-3 14-53-12 10-12 6-17 22-31q10-15 29-19Z"
      />
      <path
        fill="#a71623"
        d="m259 116-17 22-26 13 23-4-22 10 17 6-2 12-53-12 16-29 29-26Z"
      />
      <path fill="#ff9583" d="M198 131q18-38 48-47l5 6-23 10z" />
      <path fill="#283424" d="m243 84 4-2q6 8 19 9l2 4q-15 1-25-11Z" />
      {/* Near arm */}
      <path
        fill="#e38550"
        d="M241 98q14 13-6 24l-32 7-27 20-3 9-6 2 1-7-8 5-5-2 7-13 10-4 21-26q5-6 13-7l20-9q8-5 15 1Z"
      />
      <path
        fill="#a64c30"
        d="M242 111q-2 9-11 11l-28 7-27 20-3 9-6 2 4-13 26-26 20-5z"
      />
      <path
        fill="#ffb473"
        d="m173 139 20-26q5-6 13-7l20-9q8-5 15 1l-14 3-15 9-14 4z"
      />
      <path
        fill="#26331d"
        d="M221 102q22-19 26 4 1 13-19 19l2-4q17-6 12-18-4-9-21-1Z"
      />
      {/* Leading leg */}
      <path
        fill="#e1844d"
        d="m236 161 44 9q16 3 14 16l-32 72-17-6 11-45 7-14-34-1z"
      />
      <path
        fill="#a3492e"
        d="m236 175 40 12-14 22-13 44-4-1 11-45 7-14-34-1Z"
      />
      <path
        fill="#ffb673"
        d="m247 164 33 6q16 3 14 16l-14 31 6-24q8-16-12-18l-28-4Z"
      />
      <path
        fill="#121916"
        d="M185 154q20 6 48 7l25 3-9 35-34-2-15 16-36-20q4-21 21-39Z"
      />
      <path fill="#2c352e" d="m182 161 52 6-24 4 30 14-32-6-24 10 13-15Z" />
      <path fill="#ff493f" d="m248 164 3 1-8 30-3-1zm-81 25 31 18-2 2-31-18z" />
      <path fill="#fff5da" d="m251 230 20 7-10 23-18-5Z" />
      <path fill="#202226" d="m250 234 19 7-1 3-19-7z" />
      <path
        fill="#cf2632"
        d="M243 248q9 10 19 4l14 14 16 4q8 3 4 9h-31l-30-11z"
      />
      <path
        fill="#141d18"
        d="m243 250 6 7-2 8-10-3zm10 12 26 9-21-2zm9-2 5-4 2 2-5 3zm5 3 5-3 2 2-5 3Z"
      />
      <path fill="#fff3ce" d="m236 264 28 10q25 4 32 0 6 9-14 9l-19-2-30-11z" />
      <rect width="460" height="320" fill="url(#trail-fade)" />
      <style>{`
        @media (prefers-reduced-motion: no-preference) {
          .trail-clouds { animation: trail-drift 13s ease-in-out infinite alternate }
        }
        @keyframes trail-drift { to { transform: translateX(-18px) } }
      `}</style>
    </svg>
  );
}
