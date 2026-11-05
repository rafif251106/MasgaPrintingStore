<?php

namespace App\Http\Controllers;

use App\Http\Requests\UploadDesignFileRequest;
use App\Models\DesignFile;
use App\Services\DesignFileStorageService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Throwable;

class DesignFileController extends Controller
{
    /**
     * POST /api/design-files
     * Mengunggah file desain custom milik pembeli.
     */
    public function store(
        UploadDesignFileRequest $request,
        DesignFileStorageService $storage
    ): JsonResponse {
        $file = $request->file('file');

        try {
            $uploaded = $storage->upload($file);
        } catch (Throwable $exception) {
            report($exception);

            return response()->json([
                'status' => 'error',
                'message' => 'File desain gagal diunggah. Silakan coba kembali.',
            ], 502);
        }

        $designFile = DesignFile::create([
            'user_id' => $request->user()->id,
            'original_name' => mb_substr(basename($file->getClientOriginalName()), 0, 255),
            'file_path' => $uploaded['url'],
            'file_type' => $uploaded['file_type'],
            'file_size_kb' => max(1, (int) ceil($file->getSize() / 1024)),
            'uploaded_at' => now(),
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'File desain berhasil diunggah.',
            'data' => $this->present($designFile),
        ], 201);
    }

    /**
     * GET /api/design-files/{id}
     * Menampilkan metadata file desain milik pengguna.
     */
    public function show(Request $request, int $id): JsonResponse
    {
        $designFile = $request->user()->designFiles()->find($id);

        if (! $designFile) {
            return $this->notFound();
        }

        return response()->json([
            'status' => 'success',
            'message' => 'File desain berhasil diambil.',
            'data' => $this->present($designFile),
        ]);
    }

    /**
     * DELETE /api/design-files/{id}
     * Menghapus file desain yang belum dipakai keranjang atau pesanan.
     */
    public function destroy(
        Request $request,
        int $id,
        DesignFileStorageService $storage
    ): JsonResponse {
        $designFile = $request->user()->designFiles()->find($id);

        if (! $designFile) {
            return $this->notFound();
        }

        if ($this->isReferenced($designFile->id)) {
            return response()->json([
                'status' => 'error',
                'message' => 'File desain tidak dapat dihapus karena sudah dipakai pada keranjang atau pesanan.',
            ], 409);
        }

        $storage->delete($designFile->file_path);
        $designFile->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'File desain berhasil dihapus.',
        ]);
    }

    private function isReferenced(int $designFileId): bool
    {
        return DB::table('cart_items')->where('design_file_id', $designFileId)->exists()
            || DB::table('order_items')->where('design_file_id', $designFileId)->exists();
    }

    private function present(DesignFile $designFile): array
    {
        return [
            'id' => $designFile->id,
            'original_name' => $designFile->original_name,
            'file_url' => $designFile->file_path,
            'file_type' => $designFile->file_type,
            'file_size_kb' => $designFile->file_size_kb,
            'uploaded_at' => $designFile->uploaded_at,
        ];
    }

    private function notFound(): JsonResponse
    {
        return response()->json([
            'status' => 'error',
            'message' => 'File desain tidak ditemukan.',
        ], 404);
    }
}
