const mongoose = require('mongoose');

// This schema powers ALL website content from the admin panel.
// Every section of the homepage, footer, banners, pages — all managed here.

const cmsContentSchema = new mongoose.Schema({
  key: { type: String, required: true, unique: true },
  // Examples of keys:
  // homepage.hero.title
  // homepage.hero.subtitle
  // homepage.hero.backgroundImage
  // homepage.howItWorks.steps
  // homepage.appDownload.playStoreLink
  // homepage.appDownload.appStoreLink
  // footer.company.links
  // footer.copyright
  // page.about.content
  // page.terms.content
  // page.privacy.content
  // banner.top.image
  // banner.top.link
  // seo.homepage.title
  // seo.homepage.description

  type: {
    type: String,
    enum: ['text', 'richtext', 'image', 'link', 'json', 'boolean'],
    default: 'text',
  },

  value: { type: mongoose.Schema.Types.Mixed, required: true },
  // For text: plain string
  // For richtext: HTML string
  // For image: Cloudinary URL string
  // For json: array or object (e.g. list of steps, links)
  // For boolean: true/false (e.g. show/hide a section)

  label: { type: String }, // Human-readable label shown in admin CMS editor
  section: { type: String }, // e.g. "homepage", "footer", "about", "banner"

  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'AdminUser' },
}, { timestamps: true });

module.exports = mongoose.model('CmsContent', cmsContentSchema);
