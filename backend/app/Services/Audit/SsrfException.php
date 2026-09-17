<?php

namespace App\Services\Audit;

/** Marker exception for SSRF / validation rejections (mapped to HTTP 422). */
class SsrfException extends \RuntimeException {}
