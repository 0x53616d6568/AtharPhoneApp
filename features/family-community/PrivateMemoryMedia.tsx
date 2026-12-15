import React, { useState } from 'react';
import { Image } from 'react-native';
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { useVideoPlayer, VideoView } from 'expo-video';
import { Button, Text } from '../../components/ui';
import { useLocale } from '../../lib/locale';

type MediaProps = { mime: string; uri: string; token: string };

export function PrivateMemoryMedia(props: MediaProps) {
  const { locale } = useLocale();
  const [videoOpen, setVideoOpen] = useState(false);
  if (props.mime !== 'video/mp4') return <PhotoOrVoice {...props} />;
  return <>
    <Button variant="outline" label={videoOpen ? { ar: 'إغلاق الفيديو', fr: 'Fermer la vidéo', en: 'Close video' }[locale]
      : { ar: 'عرض الفيديو', fr: 'Voir la vidéo', en: 'Watch video' }[locale]} onPress={() => setVideoOpen(open => !open)} />
    {videoOpen && <PrivateVideo uri={props.uri} token={props.token} />}
  </>;
}

function PrivateVideo({ uri, token }: { uri: string; token: string }) {
  const player = useVideoPlayer({ uri, headers: { Authorization: 'Bearer ' + token }, useCaching: false });
  return <VideoView player={player} style={{ width: '100%', height: 220 }} nativeControls />;
}

function PhotoOrVoice({ mime, uri, token }: MediaProps) {
  const { locale } = useLocale();
  const t = (ar: string, fr: string, en: string) => ({ ar, fr, en })[locale];
  const player = useAudioPlayer(null);
  const status = useAudioPlayerStatus(player);
  const [photo, setPhoto] = useState('');
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  const headers = { Authorization: 'Bearer ' + token };
  async function showPhoto() {
    if (photo) { setPhoto(''); return; }
    setBusy(true);
    setError(false);
    try {
      const res = await fetch(uri, { headers, redirect: 'error' });
      if (!res.ok || res.headers.get('content-type')?.split(';')[0] !== 'image/webp') throw Error('Missing photo');
      const bytes = new Uint8Array(await res.arrayBuffer());
      let binary = '';
      for (let i = 0; i < bytes.length; i += 8192) binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
      setPhoto('data:image/webp;base64,' + btoa(binary));
    } catch { setError(true); }
    finally { setBusy(false); }
  }
  return <>
    {mime === 'image/webp' ? <>
      <Button variant="outline" disabled={busy} label={photo ? t('إخفاء الصورة', 'Masquer la photo', 'Hide photo') : t('عرض الصورة', 'Voir la photo', 'View photo')}
        onPress={() => void showPhoto()} />
      {photo && <Image source={{ uri: photo }} style={{ width: '100%', height: 220 }} resizeMode="contain"
        accessibilityLabel={t('صورة خاصة', 'Photo privée', 'Private photo')} />}
    </> : <Button variant="outline" label={status.playing ? t('إيقاف مؤقت', 'Pause', 'Pause') : t('تشغيل التسجيل', 'Écouter', 'Play recording')}
      onPress={() => {
        if (status.playing) { player.pause(); return; }
        if (!status.isLoaded) player.replace({ uri, headers });
        if (status.didJustFinish) void player.seekTo(0);
        player.play();
      }} />}
    {error && <Text accessibilityRole="alert">{t('تعذّر فتح الصورة', 'Photo indisponible', 'Could not open the photo')}</Text>}
  </>;
}
