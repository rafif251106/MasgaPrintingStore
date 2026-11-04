'use client';

import { useEffect, useRef } from 'react';
import { useAuth } from '@/context/AuthContext';

interface GoogleCredentialResponse {
  credential?: string;
}

interface GoogleIdentityApi {
  initialize(options: {
    client_id: string;
    callback: (response: GoogleCredentialResponse) => void;
    auto_select?: boolean;
  }): void;
  renderButton(element: HTMLElement, options: {
    theme?: 'outline' | 'filled_blue' | 'filled_black';
    size?: 'large' | 'medium' | 'small';
    shape?: 'rectangular' | 'pill' | 'circle' | 'square';
    text?: 'signin_with' | 'signup_with' | 'continue_with' | 'signin';
    width?: number;
    logo_alignment?: 'left' | 'center';
  }): void;
}

declare global {
  interface Window {
    google?: { accounts: { id: GoogleIdentityApi } };
  }
}

interface GoogleAuthButtonProps {
  onSuccess?: () => void;
  onError?: (error: string) => void;
  disabled?: boolean;
}

const GOOGLE_SCRIPT_URL = 'https://accounts.google.com/gsi/client';

export default function GoogleAuthButton({ onSuccess, onError, disabled = false }: GoogleAuthButtonProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const callbacksRef = useRef({ onSuccess, onError });
  const { loginWithGoogle, isLoading } = useAuth();
  const loginWithGoogleRef = useRef(loginWithGoogle);
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

  useEffect(() => {
    callbacksRef.current = { onSuccess, onError };
    loginWithGoogleRef.current = loginWithGoogle;
  }, [onSuccess, onError, loginWithGoogle]);

  useEffect(() => {
    if (!clientId) {
      callbacksRef.current.onError?.('Google Login belum dikonfigurasi. Isi NEXT_PUBLIC_GOOGLE_CLIENT_ID di fe-masga/.env.local.');
      return;
    }

    let disposed = false;
    const renderGoogleButton = () => {
      if (disposed || !containerRef.current || !window.google?.accounts.id) return;

      containerRef.current.replaceChildren();
      window.google.accounts.id.initialize({
        client_id: clientId,
        auto_select: false,
        callback: async ({ credential }) => {
          if (!credential) {
            callbacksRef.current.onError?.('Google tidak mengembalikan credential login.');
            return;
          }

          const response = await loginWithGoogleRef.current(credential);
          if (response.success) {
            callbacksRef.current.onSuccess?.();
          } else {
            callbacksRef.current.onError?.(response.error || 'Gagal masuk dengan akun Google.');
          }
        },
      });
      window.google.accounts.id.renderButton(containerRef.current, {
        theme: 'outline',
        size: 'large',
        shape: 'pill',
        text: 'continue_with',
        logo_alignment: 'left',
        width: Math.min(400, Math.max(240, containerRef.current.clientWidth)),
      });
    };

    const script = document.querySelector<HTMLScriptElement>(`script[src="${GOOGLE_SCRIPT_URL}"]`);
    if (window.google?.accounts.id) {
      renderGoogleButton();
    } else if (script) {
      script.addEventListener('load', renderGoogleButton);
    } else {
      const newScript = document.createElement('script');
      newScript.src = GOOGLE_SCRIPT_URL;
      newScript.async = true;
      newScript.defer = true;
      newScript.onload = renderGoogleButton;
      newScript.onerror = () => callbacksRef.current.onError?.('Skrip login Google gagal dimuat. Periksa koneksi internet Anda.');
      document.head.appendChild(newScript);
    }

    return () => {
      disposed = true;
      script?.removeEventListener('load', renderGoogleButton);
    };
  }, [clientId]);

  return (
    <div
      ref={containerRef}
      className={`flex min-h-11 w-full justify-center ${disabled || isLoading ? 'pointer-events-none opacity-60' : ''}`}
      aria-label="Masuk dengan Google"
    />
  );
}
