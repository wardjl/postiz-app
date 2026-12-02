# Legal pages for the self-hosted instance

These are the Terms of Service and Privacy Policy actually served at
`https://postiz.wardleenders.com/terms` and `/privacy`.

## Why they live here and not in the app

That deployment runs the **upstream release image** (`ghcr.io/gitroomhq/postiz-app`), not this
fork, so the Next.js pages in `apps/frontend/src/app/(app)/{terms,privacy}` are never built or
served there. The live pages come from a small standalone nginx container instead, which sits
next to Postiz behind the same Traefik proxy and only answers the two legal paths.

Keep the two copies in sync: the HTML here and the `contentHtml` of those Next.js pages say the
same thing, so that whichever one ends up being served is correct.

## Layout

```
terms/index.html     served at /terms
privacy/index.html   served at /privacy
nginx.conf           serves both without a trailing-slash redirect
```

## Deploying a change

Copy the files up (the config lives outside the web root so it is not itself downloadable):

```
scp var/legal-pages/terms/index.html   contabo-vps:/opt/postiz-legal/terms/index.html
scp var/legal-pages/privacy/index.html contabo-vps:/opt/postiz-legal/privacy/index.html
scp var/legal-pages/nginx.conf         contabo-vps:/opt/postiz-legal-conf/default.conf
```

Both directories are bind-mounted read-only into the container, so HTML changes are live
immediately. Only a change to `nginx.conf` needs `sudo docker restart postiz-legal`.

## Creating the container from scratch

```
sudo docker run -d --name postiz-legal --restart unless-stopped --network coolify \
  -v /opt/postiz-legal:/usr/share/nginx/html:ro \
  -v /opt/postiz-legal-conf/default.conf:/etc/nginx/conf.d/default.conf:ro \
  --label traefik.enable=true \
  --label traefik.docker.network=coolify \
  --label 'traefik.http.routers.postiz-legal-https.rule=Host(`postiz.wardleenders.com`) && (PathPrefix(`/terms`) || PathPrefix(`/privacy`))' \
  --label traefik.http.routers.postiz-legal-https.entryPoints=https \
  --label traefik.http.routers.postiz-legal-https.priority=1000 \
  --label traefik.http.routers.postiz-legal-https.tls=true \
  --label traefik.http.routers.postiz-legal-https.tls.certresolver=letsencrypt \
  --label traefik.http.routers.postiz-legal-https.service=postiz-legal-svc \
  --label 'traefik.http.routers.postiz-legal-http.rule=Host(`postiz.wardleenders.com`) && (PathPrefix(`/terms`) || PathPrefix(`/privacy`))' \
  --label traefik.http.routers.postiz-legal-http.entryPoints=http \
  --label traefik.http.routers.postiz-legal-http.middlewares=redirect-to-https \
  --label traefik.http.routers.postiz-legal-http.priority=1000 \
  --label traefik.http.routers.postiz-legal-http.service=postiz-legal-svc \
  --label traefik.http.services.postiz-legal-svc.loadbalancer.server.port=80 \
  nginx:alpine
```

Notes on the choices:

- The container is deliberately **outside Coolify**, so Coolify's generated compose for the Postiz
  service stays untouched and cannot overwrite these labels.
- It joins the `coolify` network rather than the per-service network, because the per-service
  network can be recreated when the Postiz service is redeployed.
- `priority=1000` makes these routes win over Postiz's own `PathPrefix(/)` router.

Removing it is `sudo docker rm -f postiz-legal`; the two paths then fall back to Postiz.
