import {
  HighlightBlock,
  SummaryBlock,
  TopTransactionsBlock,
  BudgetStatusBlock,
  TipBlock,
  ProgressBlock,
} from "./blocks";

/** Render a block based on its type */
export function BlockRenderer({ data, loading }) {
  switch (data.type) {
    case "highlight":
      return <HighlightBlock data={data.data || data} loading={loading} />;
    case "summary":
      return <SummaryBlock data={data.data || data} loading={loading} />;
    case "top_transactions":
      return <TopTransactionsBlock data={data.data || data} loading={loading} />;
    case "budget_status":
      return <BudgetStatusBlock data={data.data || data} loading={loading} />;
    case "tip":
      return <TipBlock data={data.data || data} loading={loading} />;
    case "progress":
      return <ProgressBlock data={data.data || data} loading={loading} />;
    default:
      return null;
  }
}
