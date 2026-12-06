const mongoose = require('mongoose');

const promptSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  category: { type: String }, // "SEO", "Social", "Blog", etc.
  focusArea: { type: String }, // concise buyer need / commercial topic
  buyerSegment: { type: String },
  whyAsking: { type: String },
  purchaseConsiderations: [{ type: String }],
  businessOpportunity: { type: String },
  contentNeeded: { type: String },
  relevantProducts: [{ type: String }],
  relevantPages: [{ pageTitle: { type: String }, url: { type: String } }],
  decisionToMake: { type: String },
  informationGap: { type: String },
  competitorComparison: [{ competitorName: String, advantage: String, buyerImpact: String, sourceUrls: [String] }],
  pageImprovements: [{ pageTitle: String, url: String, issue: String, buyerImpact: String, recommendedChange: String, priority: String }],
  contentToAddress: { type: String },
  measurementPlan: [{ type: String }],
  evidenceLimitations: [{ type: String }],
  personaId: { type: mongoose.Schema.Types.ObjectId, ref: 'Persona' },
  userId: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'User' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Prompt', promptSchema);