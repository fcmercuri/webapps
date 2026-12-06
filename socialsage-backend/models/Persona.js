// models/persona.js
const mongoose = require('mongoose');

const personaSchema = new mongoose.Schema({
  // "name" is a descriptive buyer/customer segment label, not a fictional identity.
  name: { type: String, required: true },
  age: { type: Number }, // legacy field; new research does not invent ages
  bio: { type: String },
  goals: { type: [String] },
  painPoints: { type: [String] },
  avatar: { type: String },
  industry: { type: String },
  websiteUrl: { type: String },
  role: { type: String },
  buyingStage: { type: String, enum: ['cold', 'warm', 'hot'] },
  fitScore: Number,
  urgencyScore: Number,
  authorityScore: Number,
  triggerScore: Number,
  fitEvidence: String,
  urgencyEvidence: String,
  authorityEvidence: String,
  triggerEvidence: String,
  buyingTriggers: [String],
  objections: [String],
  preferredChannels: [String],
  messagingAngle: String,
  // Website-grounded buyer research fields
  segment: String,
  buyerType: String,
  decisionRole: String,
  jobsToBeDone: [String],
  purchaseCriteria: [String],
  industrySpecificContext: String,
  websiteEvidence: [{
    url: String,
    evidence: String,
    inference: String,
  }],
  confidenceLevel: { type: String, enum: ['high', 'medium', 'low'] },
  evidenceLimitations: [String],
  decisionToMake: String,
  missingInformation: [String],
  competitorAdvantages: [String],
  competitorInsights: [{ competitorName: String, websiteUrl: String, buyerAdvantage: String, buyerImpact: String, sourceUrls: [String], confidenceLevel: String }],
  pageImprovementPriorities: [{ pageTitle: String, url: String, issue: String, buyerImpact: String, recommendedChange: String, priority: String, evidence: String }],
  businessProfile: { type: mongoose.Schema.Types.Mixed },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'User',
  },
  isPremium: { type: Boolean, default: false },
  // Directional prioritisation score, not a measured conversion probability.
  conversionScore: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Persona', personaSchema);
