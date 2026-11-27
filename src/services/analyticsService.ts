import { catalogService } from "./catalogService";
import { initialActivities } from "@/data/mock";
import type {
  KPIStats,
  TopProductMetric,
  DateFilter,
  AccessTimelinePoint,
  ActivityLog,
} from "@/types";

export const analyticsService = {
  async getKPIs(period: DateFilter = "all"): Promise<KPIStats> {
    const catalogs = await catalogService.listCatalogs();
    const products = await catalogService.listProducts();

    const multiplier =
      period === "today"
        ? 0.15
        : period === "7d"
        ? 0.45
        : period === "30d"
        ? 0.8
        : period === "month"
        ? 0.65
        : 1.0;

    const baseViews = catalogs.reduce((acc, c) => acc + (c.views || 0), 0);
    const baseShares = catalogs.reduce((acc, c) => acc + (c.shares || 0), 0);
    const baseShopee = catalogs.reduce((acc, c) => acc + (c.shopeeClicks || 0), 0);
    const baseTiktok = catalogs.reduce((acc, c) => acc + (c.tiktokClicks || 0), 0);

    return {
      totalProducts: products.length,
      activeProducts: products.filter((p) => p.status === "ativo").length,
      totalCatalogs: catalogs.length,
      publishedCatalogs: catalogs.filter((c) => c.isPublished).length,
      totalViews: Math.round(baseViews * multiplier),
      totalShares: Math.round(baseShares * multiplier),
      shopeeClicks: Math.round(baseShopee * multiplier),
      tiktokClicks: Math.round(baseTiktok * multiplier),
    };
  },

  async getTimelinePoints(period: DateFilter = "7d"): Promise<AccessTimelinePoint[]> {
    const days = period === "today" ? 1 : period === "7d" ? 7 : period === "30d" ? 14 : 7;
    const points: AccessTimelinePoint[] = [];

    const now = new Date();
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const label = d.toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
      });

      const dayFactor = 1 + Math.sin(i * 1.2) * 0.3;
      points.push({
        date: label,
        visualizacoes: Math.round(180 * dayFactor + (days - i) * 15),
        cliquesShopee: Math.round(45 * dayFactor + (days - i) * 6),
        cliquesTikTok: Math.round(30 * dayFactor + (days - i) * 4),
        compartilhamentos: Math.round(14 * dayFactor + (days - i) * 2),
      });
    }

    return points;
  },

  async getTopProducts(): Promise<TopProductMetric[]> {
    const products = await catalogService.listProducts();

    return products
      .map((p) => {
        const views = p.views || Math.floor(Math.random() * 200) + 150;
        const shopeeClicks = p.shopeeClicks || Math.floor(views * 0.25);
        const tiktokClicks = p.tiktokClicks || Math.floor(views * 0.18);
        const totalClicks = shopeeClicks + tiktokClicks;
        const conversionRate = views > 0 ? (totalClicks / views) * 100 : 0;

        return {
          id: p.id,
          name: p.name,
          category: p.category,
          image: p.image,
          price: p.price,
          views,
          shopeeClicks,
          tiktokClicks,
          conversionRate: Number(conversionRate.toFixed(1)),
        };
      })
      .sort((a, b) => b.views - a.views)
      .slice(0, 5);
  },

  async getActivities(): Promise<ActivityLog[]> {
    return initialActivities;
  },
};
