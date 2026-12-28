# Rebuild and verify

Use a disposable copy and run from its root. Python 3.14 and Node 22 were used on Windows. No installation is necessary for the offline pages. Preserve UTF-8 and LF where present. Keep the historical control files byte-for-byte. Never store participant records, browser profiles, secrets or working manuscripts in this tree.

```sh
python rebuild.py
python verify.py
python search/replay.py
```

The build regenerates the Research, Write and Teach catalogs, their skill files, fictional cases, citation forms and static site. The browser UI is generated from finder/, intl/, projects/ and landing/. Edit sources and inspect the diffs before updating pins. The source checks, generated route questions and learner directory are in quality13/. See [search methods](search/README.md) and [scientific tests](methods/README.md). The historical explorer is a frozen result snapshot. Its text, error counts and comparator versions are historical. No external model is queried by the build.

For browser checks, install Python Playwright and local Chrome and Edge separately. Run python trials/access.py, python trials/browser.py, python trials/all_flows.py, python projects/browser.py and python landing/check.py. Do this in a scratch copy. Evidence scripts may write results. For a pinned official citation schema use python verify.py --schema PATH with PyYAML and jsonschema available. The script checks the schema digest.

## Hosting

Run python pages.py in a fresh copy to generate the isolated _site directory for the planned /QuillRatio/ subpath. This local simulation enables the intended addresses without deploying anything. Use a local HTTP server with the directory mounted under that exact subpath. Check the three language pages, mobile layout, downloads, custom 404 and metadata. The offline build is separate. No service worker is installed, to avoid persistent stale academic guidance. For reliable offline use extract the versioned ZIP.

Use the [live projection](PUBLICATION.md) from a reviewed main commit immediately following the archival release tag. Require protected main, an approved commit and release digests, deployment reviewers and environment restrictions. No automatic archival integration. A successful build does not establish uptime, indexing, or public access. GitHub documents a 1 GB maximum site, a 10 minute deployment timeout and a soft monthly bandwidth limit of 100 GB. Check the [current limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) and [custom workflow documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages) at launch. GitHub controls root robots policy on a shared project host.

## Maintenance

On a correction reproduce the failure with a fictional example, keep a regression case, have the relevant domain owner review the change, repeat the tests and publish a new version only after approval. Do not silently replace a cited archive. If the live site fails, pause deployment, verify the previous approved artifact and restore that site through the protected environment. Record affected versions and corrections in the changelog.
