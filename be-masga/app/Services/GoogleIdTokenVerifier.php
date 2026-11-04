<?php

namespace App\Services;

use Google\Auth\AccessToken;
use Google\Auth\HttpHandler\HttpHandlerFactory;
use GuzzleHttp\Client;
use LogicException;

class GoogleIdTokenVerifier
{
    /**
     * Validate the ID token signature and claims using Google's published keys.
     *
     * @return array<string, mixed>|false
     */
    public function verify(string $credential): array|false
    {
        $clientId = config('services.google.client_id');
        if (! is_string($clientId) || $clientId === '') {
            throw new LogicException('Google OAuth client ID is not configured.');
        }

        $caBundle = config('services.google.ca_bundle');
        $httpClient = new Client([
            'verify' => is_string($caBundle) && $caBundle !== '' ? $caBundle : true,
            'timeout' => 10,
            'connect_timeout' => 5,
        ]);
        $httpHandler = HttpHandlerFactory::build($httpClient, false);
        $tokenVerifier = new AccessToken($httpHandler);

        return $tokenVerifier->verify($credential, [
            'audience' => $clientId,
            'throwException' => true,
        ]);
    }
}
