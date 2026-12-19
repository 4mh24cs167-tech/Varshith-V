// Display the supplied photograph unchanged. The clip follows the shirt,
// ears and hair in the photograph's original 640 by 555 coordinate space.
export default function Portrait() {
  return (
    <div className="portrait">
      <svg viewBox="0 0 640 555" role="img" aria-label="Varshith V">
        <defs>
          <clipPath id="portrait-outline">
            <path
              d="M111 481 Q121 424 157 405 Q175 393 217 380 L256 363 Q263 344 277 332
              L277 314 Q257 289 253 267 Q243 271 238 250 Q230 222 241 214 L252 223
              C244 201 237 183 236 163 Q234 136 249 113 L246 114 Q260 96 286 81
              L283 80 Q301 75 316 71 L314 70 L327 70 L325 67 L337 69 L336 67
              L351 72 L353 70 L367 76 L368 74 Q389 82 398 94 L396 91
              Q416 112 420 133 Q425 148 417 180
              L413 214 Q432 204 421 243 Q416 269 399 267 Q398 294 394 313
              Q408 316 417 335 Q428 346 431 350 Q479 365 531 384
              Q557 392 574 421 Q546 497 460 524 Q320 584 171 524 Q126 507 111 481 Z"
            />
          </clipPath>
        </defs>
        <image
          href="/varshith.webp"
          width="640"
          height="555"
          clipPath="url(#portrait-outline)"
        />
      </svg>
    </div>
  );
}
