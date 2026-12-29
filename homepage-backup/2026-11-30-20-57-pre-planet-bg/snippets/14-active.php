<?php
// FOCO sitemap: disable Rank Math sitemap cache (2026-10-19)
add_filter( 'rank_math/sitemap/enable_caching', '__return_false' );