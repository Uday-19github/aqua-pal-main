import { AppLayout } from "@/components/AppLayout";
import { subsidySchemes, SubsidyScheme } from "@/lib/subsidy-data";
import { ExternalLink, Calendar, Users, IndianRupee } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useState, useEffect } from "react";
import { api } from "@/lib/api";

const Subsidies = () => {
  const [schemes, setSchemes] = useState<SubsidyScheme[]>(subsidySchemes);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSubsidies = async () => {
      try {
        const data = await api.getSubsidies();
        if (Array.isArray(data) && data.length > 0) {
          setSchemes(data as SubsidyScheme[]);
        }
      } catch (error) {
        console.error("Failed to fetch subsidies:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchSubsidies();
  }, []);

  return (
    <AppLayout title="Government Subsidies">
      <div className="space-y-6 max-w-5xl">
        <p className="text-sm text-muted-foreground">
          Explore government schemes and financial support available for aquaculture farmers.
        </p>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {schemes.map((scheme) => (
              <div key={scheme.id} className="glass-card rounded-xl p-5 flex flex-col gap-4 transition-all hover:shadow-[var(--shadow-elevated)] animate-fade-in">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-sm font-semibold text-foreground leading-snug">{scheme.name}</h3>
                  <Badge variant="secondary" className="text-[10px] shrink-0">{scheme.category}</Badge>
                </div>

                <p className="text-sm text-muted-foreground leading-relaxed">{scheme.description}</p>

                <div className="space-y-2 text-xs">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Users className="w-3.5 h-3.5" />
                    <span><strong className="text-foreground">Eligibility:</strong> {scheme.eligibility}</span>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <IndianRupee className="w-3.5 h-3.5" />
                    <span><strong className="text-foreground">Amount:</strong> {scheme.amount}</span>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Calendar className="w-3.5 h-3.5" />
                    <span><strong className="text-foreground">Deadline:</strong> {scheme.deadline}</span>
                  </div>
                </div>

                <button className="mt-auto w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity">
                  Apply Now
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
};

export default Subsidies;
