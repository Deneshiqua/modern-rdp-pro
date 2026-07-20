# GitHub Pages Deployment

Bu proje GitHub Pages üzerinde yayınlanacak şekilde yapılandırılmıştır.

## Kurulum Adımları

### 1. GitHub Repository Ayarları

1. GitHub repository'nize gidin
2. **Settings** > **Pages** sekmesine gidin
3. **Source** olarak **GitHub Actions** seçin

### 2. Deploy

Projeyi main branch'e push ettiğinizde otomatik olarak deploy olacaktır:

```bash
git add .
git commit -m "Setup GitHub Pages deployment"
git push origin main
```

### 3. Demo URL

Deploy tamamlandıktan sonra demo şu adreste yayında olacak:

```
https://<kullanıcı-adı>.github.io/<repo-adı>/
```

Örneğin:
```
https://johndoe.github.io/datetimepicker/
```

## Yerel Test

GitHub Pages'deki gibi production build'i test etmek için:

```bash
# Kok dizinden
npm run demo:build
npm run demo:start

# veya demo klasorunden
cd demo
NEXT_PUBLIC_REPO_NAME=modern-rdp-pro npm run build
npx serve out
```

Yerel gelistirme icin:

```bash
npm run demo:dev
```

## Not

- `.github/workflows/deploy.yml` dosyası otomatik deployment için yapılandırılmıştır
- `next.config.ts` dosyası GitHub Pages için gerekli ayarları içerir
- `public/.nojekyll` dosyası GitHub Jekyll işlemesini devre dışı bırakır
