<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use RuntimeException;

class ImageStorageService
{
    /**
     * Unggah gambar ke Cloudinary bila dikonfigurasi, atau ke disk publik lokal.
     *
     * @return array{url: string, public_id: string}
     */
    public function upload(UploadedFile $file, string $folder): array
    {
        $cloudName = config('services.cloudinary.cloud_name');
        $apiKey = config('services.cloudinary.api_key');
        $apiSecret = config('services.cloudinary.api_secret');

        if ($cloudName && $apiKey && $apiSecret) {
            $timestamp = time();
            $publicId = Str::uuid()->toString();
            $signature = sha1("folder={$folder}&public_id={$publicId}&timestamp={$timestamp}".$apiSecret);

            $upload = Http::withOptions([
                'verify' => config('services.cloudinary.ca_bundle') ?: true,
            ])
                ->asMultipart()
                ->attach('file', file_get_contents($file->getRealPath()), $file->getClientOriginalName())
                ->post("https://api.cloudinary.com/v1_1/{$cloudName}/image/upload", [
                    ['name' => 'api_key', 'contents' => $apiKey],
                    ['name' => 'folder', 'contents' => $folder],
                    ['name' => 'public_id', 'contents' => $publicId],
                    ['name' => 'timestamp', 'contents' => (string) $timestamp],
                    ['name' => 'signature', 'contents' => $signature],
                ]);

            if (! $upload->successful() || ! $upload->json('secure_url')) {
                throw new RuntimeException('Gambar gagal diunggah ke Cloudinary.');
            }

            return [
                'url' => (string) $upload->json('secure_url'),
                'public_id' => $folder.'/'.$publicId,
            ];
        }

        $path = $file->store($folder, 'public');

        if (! $path) {
            throw new RuntimeException('Gambar gagal disimpan ke storage.');
        }

        return [
            'url' => Storage::disk('public')->url($path),
            'public_id' => $path,
        ];
    }

    /**
     * Hapus gambar berdasarkan URL yang tersimpan.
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

    private function deleteFromCloudinary(string $url): void
    {
        $cloudName = config('services.cloudinary.cloud_name');
        $apiKey = config('services.cloudinary.api_key');
        $apiSecret = config('services.cloudinary.api_secret');

        if (! $cloudName || ! $apiKey || ! $apiSecret) {
            return;
        }

        $path = parse_url($url, PHP_URL_PATH);

        if (! is_string($path) || ! str_contains($path, '/image/upload/')) {
            return;
        }

        $assetPath = substr($path, strpos($path, '/image/upload/') + strlen('/image/upload/'));
        $assetPath = preg_replace('/^v\d+\//', '', $assetPath);
        $publicId = preg_replace('/\.[^.]+$/', '', $assetPath);
        $timestamp = time();
        $signature = sha1("public_id={$publicId}&timestamp={$timestamp}".$apiSecret);

        Http::withOptions([
            'verify' => config('services.cloudinary.ca_bundle') ?: true,
        ])->asForm()->post("https://api.cloudinary.com/v1_1/{$cloudName}/image/destroy", [
            'public_id' => $publicId,
            'api_key' => $apiKey,
            'timestamp' => $timestamp,
            'signature' => $signature,
        ]);
    }
}
