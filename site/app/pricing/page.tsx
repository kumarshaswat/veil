import type { Metadata } from "next";
import { PricingTable } from "@/components/pricing-table";
import { Container, PageHero } from "@/components/ui";

export const metadata: Metadata = { title: "Pricing", description: "Free for individuals. Pro and Teams add custom rules, auto-redact and org-wide policies." };

const compare: [string, boolean | string, boolean | string, boolean | string][] = [
  ["Built-in detectors", "30+", "30+", "30+"],
  ["On-device processing", true, true, true],
  ["Box editor (blackout / blur)", true, true, true],
  ["Custom rules & word lists", false, true, true],
  ["Auto-redact high-confidence secrets", false, true, true],
  ["Encrypted local history", false, true, true],
  ["Central policy sync", false, false, true],
  ["SSO / SAML, SCIM", false, false, true],
  ["Counts-only audit export", false, false, true],
];

export default function Pricing() {
  return (
    <>
      <PageHero title="Free for you. Fair for your team." sub="The core product is free forever. Pay only when you need rules and policies that scale past one person." />
      <Container className="py-24">
        <PricingTable />
        <div className="mt-24 overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead>
              <tr className="border-b border-line text-muted">
                <th className="py-4 font-normal">Compare plans</th>
                {["Personal", "Pro", "Teams"].map((p) => <th key={p} className="py-4 text-center font-medium text-fg">{p}</th>)}
              </tr>
            </thead>
            <tbody>
              {compare.map(([f, ...v]) => (
                <tr key={f} className="border-b border-line">
                  <td className="py-4">{f}</td>
                  {v.map((x, i) => (
                    <td key={i} className="py-4 text-center">
                      {x === true ? <span className="text-accent" aria-label="Included">●</span> : x === false ? <span className="text-muted/50" aria-label="Not included">–</span> : x}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Container>
    </>
  );
}
