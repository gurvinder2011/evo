# EVOLVE — Become More

Public storefront for EVOLVE. The site is a static HTML page with local product photos and a small catalog refresh script.

## Live website

The site is published with GitHub Pages from the `main` branch:

https://gurvinder2011.github.io/evo/

If Pages needs to be enabled, open **Settings → Pages**, choose **Deploy from a branch**, and select `main` and `/ (root)`.

## Project files

- `index.html` is the storefront and product detail experience.
- `assets/` contains the campaign image, EVOLVE logo, catalog data, and product images grouped by category.
- `scripts/refresh-catalog.mjs` and `Refresh Products.command` help refresh the product catalog after adding images.

## Publish updates

Push changes to the `main` branch. GitHub Pages publishes the files from the repository root. The optional Actions configuration is saved in `.github/pages-workflow.example.yml` for future use.

To add products, place supported images in the matching `assets/images/` category folder and run `Refresh Products.command` before committing the refreshed catalog.
