/**
 * FOCO app download bar on every blog post. Runs as a "Code Snippets" plugin snippet (#13).
 * Source of truth: homepage-backup/post-app-cta-snippet.php in the repo. Deploy with the
 * "Code Snippet Sync" workflow (action deploy, id 13); never edit it in wp-admin, or the next deploy stops.
 *
 * v2 (2026-12-18, Adi: "make it nicer", Tiimo-style): a floating rounded card instead of a flat strip.
 * - Phones: card 10px from the edges, ✕ on the left, app icon with a soft glow, "Stuck? Take step one.",
 *   then the App Store rating as stars on iPhone (live from Apple's lookup API, cached 12h, hidden if the
 *   lookup fails) or "FOCO · ADHD Task Planner" on Android, and a white pill button for that store.
 * - Desktop: the same card, 400px wide, bottom-right, with both store buttons.
 * - Slides up after the first scroll or 1.5s, whichever comes first; no motion with prefers-reduced-motion.
 * - Body gets bottom padding so the card never covers the end of the post; iPhone safe area respected.
 * Kept from v1: storefront-neutral Apple link, Play referrer for Play Console, no prices or "free" claims,
 * ✕ hides it for the browser session, GA4 event app_store_click with placement post_bar.
 * Rollback: deploy the previous version of this file from git, or deactivate the snippet.
 */
if ( ! function_exists( 'foco_bar_rating' ) ) {
	function foco_bar_rating() {
		$cached = get_transient( 'foco_bar_rating' );
		if ( is_array( $cached ) ) { return $cached; }
		$out = array();
		$res = wp_remote_get( 'https://itunes.apple.com/lookup?id=6762489184&country=us', array( 'timeout' => 4 ) );
		if ( ! is_wp_error( $res ) && 200 === wp_remote_retrieve_response_code( $res ) ) {
			$j = json_decode( wp_remote_retrieve_body( $res ), true );
			if ( ! empty( $j['results'][0]['averageUserRating'] ) && ! empty( $j['results'][0]['userRatingCount'] ) ) {
				$out = array( 'avg' => round( (float) $j['results'][0]['averageUserRating'], 1 ), 'count' => (int) $j['results'][0]['userRatingCount'] );
			}
		}
		set_transient( 'foco_bar_rating', $out, $out ? 12 * HOUR_IN_SECONDS : HOUR_IN_SECONDS );
		return $out;
	}
}
add_action( 'wp_footer', function () {
	if ( is_admin() || ! is_singular( 'post' ) ) { return; }
	$ios    = 'https://apps.apple.com/app/id6762489184';
	$play   = 'https://play.google.com/store/apps/details?id=com.adiben.foco&referrer=utm_source%3Dtryfoco%26utm_medium%3Dpost_bar';
	$rating = foco_bar_rating();
	$css = '.foco-bar{position:fixed;left:10px;right:10px;bottom:calc(10px + env(safe-area-inset-bottom));z-index:99990;font-family:"Plus Jakarta Sans",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#fff;'
		. 'background:radial-gradient(120% 140% at 0% 0%,rgba(124,58,237,.38) 0%,rgba(124,58,237,0) 55%),linear-gradient(135deg,#1c0d33 0%,#0c0516 70%);'
		. 'border:1px solid rgba(167,139,250,.32);border-radius:22px;box-shadow:0 18px 44px rgba(4,2,8,.55),0 2px 0 rgba(255,255,255,.04) inset;'
		. 'padding:10px 10px 10px 6px;opacity:0;transform:translateY(calc(100% + 24px));transition:transform .5s cubic-bezier(.2,.9,.25,1),opacity .35s ease}'
		. '.foco-bar.on{opacity:1;transform:none}'
		. '.foco-bar .fb-in{display:flex;align-items:center;gap:9px}'
		. '.foco-bar .fb-x{flex:none;width:26px;height:26px;margin:0;padding:0;border:0;border-radius:50%;background:rgba(255,255,255,.06);color:#B8B0CC;font-size:12px;line-height:26px;text-align:center;cursor:pointer}'
		. '.foco-bar .fb-x:hover{background:rgba(255,255,255,.12);color:#fff}'
		. '.foco-bar .fb-icon{flex:none;width:48px;height:48px;margin:0;border-radius:14px;box-shadow:0 0 0 1px rgba(255,255,255,.08),0 6px 20px rgba(124,58,237,.55)}'
		. '.foco-bar .fb-txt{flex:1;min-width:0;line-height:1.2}'
		. '.foco-bar .fb-txt b{display:block;font-size:15px;font-weight:800;letter-spacing:-.02em;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
		. '.foco-bar .fb-sub{display:flex;align-items:center;gap:6px;margin-top:4px;font-size:13px;color:#B8B0CC;white-space:nowrap;overflow:hidden}'
		. '.foco-bar .fb-stars{color:#FB923C;font-size:14px;letter-spacing:1px;line-height:1}'
		. '.foco-bar .fb-num{color:#fff;font-weight:700}'
		. '.foco-bar .fb-btns{flex:none;display:flex;gap:8px}'
		. '.foco-bar .fb-btn{display:inline-flex;align-items:center;gap:7px;padding:12px 17px;border-radius:999px;background:#fff;color:#2e1065 !important;font-size:15px;font-weight:800;line-height:1;text-decoration:none !important;white-space:nowrap;box-shadow:0 6px 18px rgba(0,0,0,.35);transition:transform .15s ease,box-shadow .15s ease}'
		. '.foco-bar .fb-btn:hover{transform:translateY(-1px);box-shadow:0 10px 24px rgba(0,0,0,.45)}'
		. '.foco-bar .fb-btn svg{width:17px;height:17px;flex:none}'
		. '.foco-bar.fb-ios .fb-and,.foco-bar.fb-android .fb-ios{display:none}'
		. '.foco-bar .fb-rate{display:none;align-items:center;gap:5px}.foco-bar.fb-ios.has-rate .fb-rate{display:inline-flex}.foco-bar.fb-ios.has-rate .fb-name{display:none}'
		. '.foco-bar .fb-desk{display:none}.foco-bar:not(.fb-ios):not(.fb-android) .fb-desk{display:inline}.foco-bar:not(.fb-ios):not(.fb-android) .fb-mob{display:none}'
		. 'body.has-foco-bar{padding-bottom:calc(96px + env(safe-area-inset-bottom)) !important}'
		. '@media (min-width:900px){.foco-bar{left:auto;right:24px;bottom:24px;width:420px;padding:14px 14px 14px 10px}.foco-bar .fb-in{flex-wrap:wrap}.foco-bar .fb-txt{flex:1 1 220px}.foco-bar:not(.fb-ios):not(.fb-android) .fb-btns{flex:1 1 100%;padding-left:38px}.foco-bar .fb-btn{padding:11px 16px;font-size:14px}body.has-foco-bar{padding-bottom:0 !important}}'
		. '@media (max-width:380px){.foco-bar{left:8px;right:8px;padding:8px 8px 8px 4px}.foco-bar .fb-in{gap:7px}.foco-bar .fb-x{width:24px;height:24px;line-height:24px;font-size:12px}.foco-bar .fb-icon{width:42px;height:42px;border-radius:11px}.foco-bar .fb-txt b{font-size:13.5px}.foco-bar .fb-sub{font-size:12px}.foco-bar .fb-stars{font-size:12px;letter-spacing:0}.foco-bar .fb-btn{padding:11px 15px;font-size:14px;gap:6px}.foco-bar .fb-btn svg{width:15px;height:15px}}'
		. '@media (max-width:560px){.foco-bar:not(.fb-ios):not(.fb-android) .fb-in{flex-wrap:wrap}.foco-bar:not(.fb-ios):not(.fb-android) .fb-txt{flex:1 1 150px}.foco-bar:not(.fb-ios):not(.fb-android) .fb-btns{flex:1 1 100%}.foco-bar:not(.fb-ios):not(.fb-android) .fb-btn{flex:1 1 0;justify-content:center;padding-left:8px;padding-right:8px}body.has-foco-bar:has(.foco-bar:not(.fb-ios):not(.fb-android)){padding-bottom:calc(150px + env(safe-area-inset-bottom)) !important}}@media (prefers-reduced-motion:reduce){.foco-bar{transition:opacity .2s ease;transform:none}}'
		. '@media print{.foco-bar{display:none}}';
	$apple_svg = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701"/></svg>';
	$play_svg  = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M22.018 13.298l-3.919 2.218-3.515-3.493 3.543-3.521 3.891 2.202a1.49 1.49 0 0 1 0 2.594zM1.337.924a1.486 1.486 0 0 0-.112.568v21.017c0 .217.045.419.124.6l11.155-11.087L1.337.924zm12.207 10.065l3.258-3.238L3.45.195a1.466 1.466 0 0 0-.946-.179l11.04 10.973zm0 2.067l-11 10.933c.298.036.612-.016.906-.183l13.324-7.54-3.23-3.21z"/></svg>';
	$rate = '';
	if ( $rating ) {
		$label = sprintf( 'Rated %s out of 5 from %d ratings on the App Store', $rating['avg'], $rating['count'] );
		$rate  = '<span class="fb-rate" role="img" aria-label="' . esc_attr( $label ) . '"><span class="fb-stars" aria-hidden="true">&#9733;&#9733;&#9733;&#9733;&#9733;</span> <span class="fb-num" aria-hidden="true">' . esc_html( $rating['avg'] ) . '</span></span>';
	}
	$name = '<span class="fb-name">FOCO &middot; ADHD Task Planner</span>';
	$js = '(function(){var b=document.getElementById("foco-bar");if(!b)return;try{if(sessionStorage.getItem("focoBarClosed")){b.remove();return}}catch(e){}'
		. 'var u=navigator.userAgent||"";if(/iPhone|iPad|iPod/.test(u)||(/Macintosh/.test(u)&&navigator.maxTouchPoints>1))b.classList.add("fb-ios");else if(/Android/i.test(u))b.classList.add("fb-android");'
		. 'var shown=false;function show(){if(shown)return;shown=true;document.body.classList.add("has-foco-bar");b.classList.add("on");window.removeEventListener("scroll",show)}'
		. 'window.addEventListener("scroll",show,{passive:true});setTimeout(show,1500);'
		. 'b.querySelector(".fb-x").addEventListener("click",function(){b.classList.remove("on");document.body.classList.remove("has-foco-bar");try{sessionStorage.setItem("focoBarClosed","1")}catch(e){}setTimeout(function(){b.remove()},500)});'
		. 'b.querySelectorAll(".fb-btn").forEach(function(a){a.addEventListener("click",function(){if(window.gtag)gtag("event","app_store_click",{store:a.classList.contains("fb-ios")?"app_store":"google_play",placement:"post_bar"})})})})();';
	echo '<style>' . $css . '</style>'
		. '<div class="foco-bar' . ( $rating ? ' has-rate' : '' ) . '" id="foco-bar" role="complementary" aria-label="Get the FOCO app"><div class="fb-in">'
		. '<button class="fb-x" type="button" aria-label="Close">&#10005;</button>'
		. '<img class="fb-icon" src="https://www.tryfoco.com/wp-content/uploads/2026/10/app-icon-foco.png" width="52" height="52" alt="FOCO app icon">'
		. '<div class="fb-txt"><b>Stuck? Take step one.</b><span class="fb-sub">' . $rate . $name . '</span></div>'
		. '<div class="fb-btns"><a class="fb-btn fb-ios" href="' . $ios . '" target="_blank" rel="noopener">' . $apple_svg . '<span class="fb-mob">Get</span><span class="fb-desk">App Store</span></a>'
		. '<a class="fb-btn fb-and" href="' . esc_url( $play ) . '" target="_blank" rel="noopener">' . $play_svg . '<span class="fb-mob">Get</span><span class="fb-desk">Google Play</span></a></div>'
		. '</div></div><script>' . $js . '</script>'; // phpcs:ignore WordPress.Security.EscapeOutput -- static markup
}, 50 );
