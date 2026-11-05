<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use RuntimeException;

class DesignFileStorageService
{
    private const FOLDER = 'design-files';

    /**
     * Unggah file desain ke Cloudinary bila dikonfigurasi, atau ke disk publik lokal.
     *
     * @return array{url: string, file_type: string}
     */
    public function upload(UploadedFile $file): array
    {
        $fileType = $this->fileType($file);

        if ($this->cloudinaryConfigured()) {
            return $this->uploadToCloudinary($file, $fileType);
        }

        $path = $file->store(self::FOLDER, 'public');

        if (! $path) {
            throw new RuntimeException('File desain gagal disimpan ke storage.');
        }

        return [
            'url' => Storage::disk('public')->url($path),
            'file_type' => $fileType,
        ];
    }

    /**
     * Hapus file desain berdasarkan URL yang tersimpan.
     */
    public function delete(?string $url): void
    {
        if (! $url) {
            return;
        }

        if (str_contains($url, 'res.cloudinary.com')) {
            $this->deleteFromCloudinary($url);

            return;
        }

        $path = parse_url($url, PHP_URL_PATH);

        if (is_string($path) && str_contains($path, '/storage/')) {
            $relative = substr($path, strpos($path, '/storage/') + strlen('/storage/'));

            if ($relative !== '') {
                Storage::disk('public')->delete($relative);
            }
        }
    }

    private function cloudinaryConfigured(): bool
    {
        return config('services.cloudinary.cloud_name')
            && config('services.cloudinary.api_key')
            && config('services.cloudinary.api_secret');
    }

    private function fileType(UploadedFile $file): string
    {
        $extension = strtolower($file->getClientOriginalExtension());

        return $extension === 'jpeg' ? 'jpg' : $extension;
    }

    /**
     * @return array{url: string, file_type: string}
     */
    private function uploadToCloudinary(UploadedFile $file, string $fileType): array
    {
        $cloudName = config('services.cloudinary.cloud_name');
        $apiKey = config('services.cloudinary.api_key');
        $apiSecret = config('services.cloudinary.api_secret');
        $resourceType = $fileType === 'pdf' ? 'raw' : 'image';
        $timestamp = time();
        $publicId = Str::uuid()->toString();
        $signature = sha1(
            'folder='.self::FOLDER."&public_id={$publicId}&timestamp={$timestamp}".$apiSecret
        );

        $upload = Http::withOptions([
            'verify' => config('services.cloudinary.ca_bundle') ?: true,
        ])
            ->asMultipart()
            ->attach('file', file_get_contents($file->getRealPath()), $file->getClientOriginalName())
            ->post("https://api.cloudinary.com/v1_1/{$cloudName}/{$resourceType}/upload", [
                ['name' => 'api_key', 'contents' => $apiKey],
                ['name' => 'folder', 'contents' => self::FOLDER],
                ['name' => 'public_id', 'contents' => $publicId],
                ['name' => 'timestamp', 'contents' => (string) $timestamp],
                ['name' => 'signature', 'contents' => $signature],
            ]);

        if (! $upload->successful() || ! $upload->json('secure_url')) {
            throw new RuntimeException('File desain gagal diunggah ke Cloudinary.');
        }

        return [
            'url' => (string) $upload->json('secure_url'),
            'file_type' => $fileType,
        ];
    }

    private function deleteFromCloudinary(string $url): void
    {
        $cloudName = config('services.cloudinary.cloud_name');
        $apiKey = config('services.cloudinary.api_key');
        $apiSecret = config('services.cloudinary.api_secret');

        if (! $cloudName || ! $apiKey || ! $apiSecret) {
            return;
        }

        $path = parse_url($url, PHP_URL_PATH);

        if (! is_string($path)) {
            return;
        }

        $resourceType = str_contains($path, '/raw/upload/') ? 'raw' : 'image';
        $marker = "/{$resourceType}/upload/";

        if (! str_contains($path, $marker)) {
            return;
        }

        $assetPath = substr($path, strpos($path, $marker) + strlen($marker));
        $assetPath = preg_replace('/^v\d+\//', '', $assetPath);
        $publicId = $resourceType === 'raw'
            ? $assetPath
            : preg_replace('/\.[^.]+$/', '', $assetPath);
        $timestamp = time();
        $signature = sha1("public_id={$publicId}&timestamp={$timestamp}".$apiSecret);

        Http::withOptions([
            'verify' => config('services.cloudinary.ca_bundle') ?: true,
        ])->asForm()->post("https://api.cloudinary.com/v1_1/{$cloudName}/{$resourceType}/destroy", [
            'public_id' => $publicId,
            'api_key' => $apiKey,
            'timestamp' => $timestamp,
            'signature' => $signature,
        ]);
    }
}
