import { useState } from "react";
type Row = Record<string, any>;
export function Reports({
  metrics,
  campaigns,
  edit,
}: {
  metrics: Row[];
  campaigns: Row[];
  edit: (s: Row) => void;
}) {
  const [filter, set] = useState("");
  const filtered = metrics.filter((r) => !filter || filter === r.campaign);
  const sum = (key: string) => filtered.reduce((a, r) => a + Number(r[key]), 0);
  const ratio = (a: string, b: string, n: number, unit: string) =>
    sum(b) ? ((n * sum(a)) / sum(b)).toFixed(2) + unit : "—";
  return (
    <section className="panel pad">
      <h3>Campaign performance</h3>
      {campaigns.length ? (
        <>
          <div className="actions">
            <select
              aria-label="Filter by campaign"
              value={filter}
              onChange={(e) => set(e.target.value)}
            >
              <option value="">All campaigns</option>
              {campaigns.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <button
              onClick={() => edit({ campaign: filter || campaigns[0].id })}
            >
              Record results
            </button>
          </div>
          {filtered.length ? (
            <>
              <div className="report">
                {Object.entries({
                  Impressions: sum("impressions"),
                  Clicks: sum("clicks"),
                  Conversions: sum("conversions"),
                  "Click-through rate": ratio(
                    "clicks",
                    "impressions",
                    100,
                    "%",
                  ),
                  "Ad spend": sum("spend").toFixed(2),
                  Revenue: sum("revenue").toFixed(2),
                  "Conversion rate": ratio("conversions", "clicks", 100, "%"),
                  "Return on ad spend": ratio("revenue", "spend", 1, "×"),
                }).map(([k, v]) => (
                  <div key={k}>
                    <small>{k}</small>
                    <h4>{v}</h4>
                  </div>
                ))}
              </div>
              {filtered.map((row) => (
                <button
                  className="job"
                  key={[row.campaign, row.day, row.channel].join("/")}
                  onClick={() => edit(row)}
                >
                  <div className="min-w-0 flex-1">
                    <b className="block truncate">
                      {campaigns.find((c) => c.id === row.campaign)?.name} ·{" "}
                      {row.channel}
                    </b>
                    <small>
                      {row.day} · {row.clicks} clicks · {row.conversions}{" "}
                      conversions
                    </small>
                  </div>
                  Edit
                </button>
              ))}
            </>
          ) : (
            <p>
              Record daily totals from your marketing channels to calculate
              performance.
            </p>
          )}
        </>
      ) : (
        <p>Create a campaign to start recording results.</p>
      )}
    </section>
  );
}
export function Tracking({ name, site }: { name: string; site: string }) {
  const [source, setSource] = useState("linkedin"),
    [medium, setMedium] = useState("social");
  const url = new URL(site);
  for (const [key, value] of Object.entries({ source, medium, campaign: name }))
    url.searchParams.set("utm_" + key, value);
  return (
    <div className="grid gap-4">
      <label>
        Source
        <input value={source} onChange={(e) => setSource(e.target.value)} />
      </label>
      <label>
        Medium
        <input value={medium} onChange={(e) => setMedium(e.target.value)} />
      </label>
      <label>
        Campaign URL
        <textarea
          readOnly
          rows={4}
          onFocus={(e) => e.target.select()}
          value={url.href}
        />
      </label>
      <p>
        Use this link in your content to attribute visits in your website
        analytics.
      </p>
    </div>
  );
}
