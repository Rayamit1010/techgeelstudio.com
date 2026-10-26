import type { Metadata } from "next";
import AuthorityGuide from "@/components/sections/AuthorityGuide";
export const metadata: Metadata = { title: "How to Measure AI Search Visibility", description: "A cautious measurement framework for recording brand mentions, source citations, and answer quality in AI-assisted search.", alternates: { canonical: "https://techgeekstudio.com/guides/ai-search-visibility/measuring-ai-visibility" } };
export default function Page() { return <AuthorityGuide slug="measuring-ai-visibility" eyebrow="AI search visibility guide" title="How to Measure Brand Visibility in AI Answers" description="A useful measurement system records what was asked, what was answered, which sources appeared, and what changed over time." sections={[
  { heading: "Define a small prompt set", body: "Choose a bounded set of buyer questions across discovery, comparison, and problem-solving intent. Keep the wording, location, language, and date with every observation so results are comparable." },
  { heading: "Record the full answer context", body: "Save the prompt, answer, cited links, whether your organisation appeared, and whether the answer was accurate. A mention without a useful or correct source is not the same as qualified visibility." },
  { heading: "Report direction, not certainty", body: "Look for repeated patterns across prompts and dates. Treat the data as directional because answers vary by model, account, location, retrieval context, and system updates. Use the findings to choose tests, then measure again." },
]} />; }
