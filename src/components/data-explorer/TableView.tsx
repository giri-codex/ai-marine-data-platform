import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Loader2, Inbox } from "lucide-react";
import { ExplorerFilters } from "@/pages/DataExplorer";
import { useState, useEffect } from "react";
import { fetchOBISData, type SpeciesOccurrence } from "@/services/marineApi";

interface TableViewProps {
  filters: ExplorerFilters;
}

export const TableView = ({ filters }: TableViewProps) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [records, setRecords] = useState<SpeciesOccurrence[]>([]);
  const itemsPerPage = 10;

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      setCurrentPage(1);
      try {
        const geometry = filters.location === "arabian-sea"
          ? "POLYGON((60 5, 60 25, 78 25, 78 5, 60 5))"
          : filters.location === "bay-of-bengal"
          ? "POLYGON((78 5, 78 22, 95 22, 95 5, 78 5))"
          : "POLYGON((68 5, 68 25, 90 25, 90 5, 68 5))";

        const data = await fetchOBISData({
          geometry,
          scientificName: filters.species !== "all" ? filters.species : undefined,
          limit: 100,
        });
        setRecords(data);
      } catch (error) {
        console.error("Error loading table data:", error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [filters]);

  const totalPages = Math.ceil(records.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedData = records.slice(startIndex, startIndex + itemsPerPage);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="w-8 h-8 animate-spin text-primary mr-3" />
        <span className="text-muted-foreground">Fetching data from OBIS...</span>
      </div>
    );
  }

  if (records.length === 0) {
    return (
      <div className="text-center py-16">
        <Inbox className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
        <p className="text-muted-foreground">No records found for this region.</p>
        <p className="text-xs text-muted-foreground mt-1">Try adjusting your filters or region.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead className="text-foreground font-semibold">Species</TableHead>
                <TableHead className="text-foreground font-semibold">Latitude</TableHead>
                <TableHead className="text-foreground font-semibold">Longitude</TableHead>
                <TableHead className="text-foreground font-semibold">Date</TableHead>
                <TableHead className="text-foreground font-semibold">Depth(m)</TableHead>
                <TableHead className="text-foreground font-semibold">Count</TableHead>
                <TableHead className="text-foreground font-semibold">Source</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedData.map((row, idx) => (
                <TableRow key={idx} className="hover:bg-muted/30 transition-colors">
                  <TableCell className="font-medium text-primary">{row.scientificName}</TableCell>
                  <TableCell className="text-muted-foreground">{row.decimalLatitude?.toFixed(4)}</TableCell>
                  <TableCell className="text-muted-foreground">{row.decimalLongitude?.toFixed(4)}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {row.eventDate ? new Date(row.eventDate).toLocaleDateString() : "—"}
                  </TableCell>
                  <TableCell className="text-foreground">
                    {row.depth != null ? (
                      <Badge variant="secondary" className="bg-blue-500/20 text-blue-400 border-blue-500/30">
                        {row.depth}
                      </Badge>
                    ) : "—"}
                  </TableCell>
                  <TableCell className="text-foreground">
                    <Badge variant="secondary" className="bg-green-500/20 text-green-400 border-green-500/30">
                      {row.individualCount || 1}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground text-xs">{row.basisOfRecord}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="text-sm text-muted-foreground">
          Showing {startIndex + 1}-{Math.min(startIndex + itemsPerPage, records.length)} of {records.length} records (OBIS)
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setCurrentPage(Math.max(1, currentPage - 1))} disabled={currentPage === 1}>
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <span className="text-sm text-foreground">Page {currentPage} of {totalPages}</span>
          <Button variant="outline" size="sm" onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))} disabled={currentPage === totalPages}>
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
};
