export default async function handler(req, res) {
  // CORS headers - Máxima compatibilidade
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS, HEAD');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept, User-Agent, X-Requested-With');
  res.setHeader('Cache-Control', 'no-cache');
  
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const playlistUrl = 'http://flowinbler.net/get.php?username=nXKshT&password=tFTkXq&type=m3u_plus&output=ts';

  try {
    console.log('🚀 Vercel Function: Iniciando carregamento da playlist...');
    
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 45000); // 45s timeout
    
    const response = await fetch(playlistUrl, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'application/vnd.apple.mpegurl, text/plain, */*',
        'Referer': 'https://streamora.vercel.app',
        'Accept-Language': 'en-US,en;q=0.9'
      }
    });
    
    clearTimeout(timeoutId);

    console.log(`📡 Response Status: ${response.status} ${response.statusText}`);

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const text = await response.text();
    const channelCount = (text.match(/#EXTINF/g) || []).length;

    console.log(`✅ SUCESSO! ${channelCount} canais carregados, ${(text.length/1024).toFixed(1)}KB`);

    // Validar playlist
    if (!text.includes('#EXTINF') || !text.includes('#EXTM3U') || channelCount < 10) {
      throw new Error(`Playlist inválida: ${channelCount} canais encontrados`);
    }

    // Headers para servir como M3U
    res.setHeader('Content-Type', 'application/vnd.apple.mpegurl; charset=utf-8');
    res.setHeader('Content-Disposition', 'inline; filename="playlist.m3u"');
    
    return res.status(200).send(text);

  } catch (error) {
    console.error('❌ Erro na Vercel Function:', error.message);
    
    // Retornar erro em JSON para debug no frontend
    res.setHeader('Content-Type', 'application/json');
    return res.status(500).json({
      success: false,
      error: 'Falha ao carregar playlist via Vercel Function',
      message: error.message,
      timestamp: new Date().toISOString(),
      suggestion: 'Tentando métodos alternativos...'
    });
  }
}
