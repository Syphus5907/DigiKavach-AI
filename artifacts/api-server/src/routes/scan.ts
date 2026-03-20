import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { scansTable } from "@workspace/db/schema";
import { desc, eq, count, avg, sql } from "drizzle-orm";
import { detect } from "../lib/detector.js";
import { AnalyzeThreatBody, GetScanHistoryQueryParams, DeleteScanRecordParams, GetLiveThreatFeedQueryParams } from "@workspace/api-zod";

const router: IRouter = Router();

router.post("/scan", async (req, res) => {
  try {
    const parsed = AnalyzeThreatBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid input", message: String(parsed.error) });
      return;
    }

    const { type, content, demoMode, privateMode } = parsed.data;

    let inputContent = content;
    let inputType = type;

    if (demoMode) {
      const demos = [
        { type: "url" as const, content: "http://sbi-bank-kyc-verify.tk/login?otp=update&account=blocked" },
        { type: "message" as const, content: "URGENT: Your SBI account has been BLOCKED. Enter your OTP immediately at http://sbi-secure.xyz to avoid permanent suspension." },
        { type: "url" as const, content: "https://amazon-lucky-winner-claim.ml/prize?user=you&reward=iphone15" },
      ];
      const demo = demos[Math.floor(Math.random() * demos.length)];
      inputContent = demo.content;
      inputType = demo.type;
    }

    const result = await detect(inputType, inputContent);

    if (privateMode) {
      res.json({
        id: 0,
        inputType,
        content: inputContent,
        riskScore: result.riskScore,
        trustScore: result.trustScore,
        threatLevel: result.threatLevel,
        scamCategory: result.scamCategory,
        confidence: result.confidence,
        redFlags: result.redFlags,
        aiExplanation: result.aiExplanation,
        simpleExplanation: result.simpleExplanation,
        safetyRecommendation: result.safetyRecommendation,
        safeAlternative: result.safeAlternative ?? null,
        analysisTime: result.analysisTime,
        timestamp: new Date().toISOString(),
        pipeline: result.pipeline,
        reasoningTree: result.reasoningTree,
        scamSimulation: result.scamSimulation ?? null,
        googleSafeBrowsingResult: result.googleSafeBrowsingResult ?? null,
      });
      return;
    }

    const [inserted] = await db.insert(scansTable).values({
      inputType,
      content: inputContent,
      riskScore: result.riskScore,
      trustScore: result.trustScore,
      threatLevel: result.threatLevel,
      scamCategory: result.scamCategory,
      confidence: result.confidence,
      redFlags: result.redFlags,
      aiExplanation: result.aiExplanation,
      simpleExplanation: result.simpleExplanation,
      safetyRecommendation: result.safetyRecommendation,
      safeAlternative: result.safeAlternative ?? null,
      analysisTime: result.analysisTime,
      pipeline: result.pipeline,
      reasoningTree: result.reasoningTree,
      scamSimulation: result.scamSimulation ?? null,
      googleSafeBrowsingResult: result.googleSafeBrowsingResult ?? null,
    }).returning();

    res.json({
      id: inserted.id,
      inputType: inserted.inputType,
      content: inserted.content,
      riskScore: inserted.riskScore,
      trustScore: inserted.trustScore,
      threatLevel: inserted.threatLevel,
      scamCategory: inserted.scamCategory,
      confidence: inserted.confidence,
      redFlags: inserted.redFlags,
      aiExplanation: inserted.aiExplanation,
      simpleExplanation: inserted.simpleExplanation,
      safetyRecommendation: inserted.safetyRecommendation,
      safeAlternative: inserted.safeAlternative,
      analysisTime: inserted.analysisTime,
      timestamp: inserted.createdAt.toISOString(),
      pipeline: inserted.pipeline,
      reasoningTree: inserted.reasoningTree,
      scamSimulation: inserted.scamSimulation,
      googleSafeBrowsingResult: inserted.googleSafeBrowsingResult,
    });
  } catch (err) {
    req.log.error({ err }, "Scan error");
    res.status(500).json({ error: "Internal error", message: "Analysis failed" });
  }
});

router.get("/history", async (req, res) => {
  try {
    const params = GetScanHistoryQueryParams.parse(req.query);
    const records = await db.select().from(scansTable)
      .orderBy(desc(scansTable.createdAt))
      .limit(params.limit ?? 50)
      .offset(params.offset ?? 0);
    const [{ value: total }] = await db.select({ value: count() }).from(scansTable);
    res.json({
      records: records.map(r => ({
        id: r.id,
        inputType: r.inputType,
        content: r.content,
        riskScore: r.riskScore,
        trustScore: r.trustScore,
        threatLevel: r.threatLevel,
        scamCategory: r.scamCategory,
        confidence: r.confidence,
        redFlags: r.redFlags,
        aiExplanation: r.aiExplanation,
        simpleExplanation: r.simpleExplanation,
        safetyRecommendation: r.safetyRecommendation,
        safeAlternative: r.safeAlternative,
        analysisTime: r.analysisTime,
        timestamp: r.createdAt.toISOString(),
        pipeline: r.pipeline,
        reasoningTree: r.reasoningTree,
        scamSimulation: r.scamSimulation,
        googleSafeBrowsingResult: r.googleSafeBrowsingResult,
      })),
      total: Number(total),
    });
  } catch (err) {
    req.log.error({ err }, "History error");
    res.status(500).json({ error: "Internal error", message: "Failed to fetch history" });
  }
});

router.delete("/history/:id", async (req, res) => {
  try {
    const { id } = DeleteScanRecordParams.parse({ id: Number(req.params.id) });
    await db.delete(scansTable).where(eq(scansTable.id, id));
    res.json({ success: true, message: "Record deleted" });
  } catch (err) {
    req.log.error({ err }, "Delete error");
    res.status(500).json({ error: "Internal error", message: "Failed to delete" });
  }
});

router.get("/stats", async (req, res) => {
  try {
    const [totalRow] = await db.select({ total: count() }).from(scansTable);
    const [avgRow] = await db.select({ avg: avg(scansTable.riskScore) }).from(scansTable);
    const rows = await db.select({ threatLevel: scansTable.threatLevel, cnt: count() }).from(scansTable).groupBy(scansTable.threatLevel);

    const byLevel: Record<string, number> = {};
    for (const r of rows) byLevel[r.threatLevel] = Number(r.cnt);

    const safeCount = byLevel["safe"] || 0;
    const totalScans = Number(totalRow.total);
    const maliciousCount = totalScans - safeCount;

    res.json({
      totalScans,
      threatsDetected: maliciousCount,
      safeCount,
      maliciousCount,
      phishingCount: (byLevel["phishing"] || 0) + (byLevel["critical"] || 0),
      scamCount: byLevel["scam"] || 0,
      criticalCount: byLevel["critical"] || 0,
      avgRiskScore: Number(avgRow.avg) || 0,
    });
  } catch (err) {
    req.log.error({ err }, "Stats error");
    res.status(500).json({ error: "Internal error", message: "Failed to fetch stats" });
  }
});

router.get("/feed", async (req, res) => {
  try {
    const params = GetLiveThreatFeedQueryParams.parse(req.query);
    const items = await db.select({
      id: scansTable.id,
      content: scansTable.content,
      threatLevel: scansTable.threatLevel,
      scamCategory: scansTable.scamCategory,
      riskScore: scansTable.riskScore,
      timestamp: scansTable.createdAt,
      inputType: scansTable.inputType,
    }).from(scansTable)
      .where(sql`${scansTable.threatLevel} != 'safe'`)
      .orderBy(desc(scansTable.createdAt))
      .limit(params.limit ?? 10);

    res.json({
      items: items.map(i => ({
        ...i,
        timestamp: i.timestamp.toISOString(),
      })),
    });
  } catch (err) {
    req.log.error({ err }, "Feed error");
    res.status(500).json({ error: "Internal error", message: "Failed to fetch feed" });
  }
});

export default router;
