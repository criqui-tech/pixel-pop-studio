import React from "react";
import { CalculateMetadataFunction, Composition } from "remotion";
import { Plan } from "./lib/base";
import { Edit } from "./Edit";
import { Catalog, CatalogProps } from "./Catalog";

const meta: CalculateMetadataFunction<Plan> = ({ props }) => ({ durationInFrames: Math.max(1, props.duration), fps: props.fps || 30, width: props.output?.w ?? 1080, height: props.output?.h ?? 1920 });
const catalogMeta: CalculateMetadataFunction<CatalogProps> = ({ props }) => ({ height: 1780 + (props.brand?.length ? 130 + props.brand.length * 70 : 0) });

export const Root: React.FC = () => (
  <>
    <Composition id="Catalog" component={Catalog} width={2200} height={1780} durationInFrames={1} fps={30} defaultProps={{ brand: [], sample: "" } as CatalogProps} calculateMetadata={catalogMeta} />
    <Composition id="Edit" component={Edit} width={1080} height={1920} durationInFrames={150} fps={30}
      defaultProps={{ video: "", duration: 150, fps: 30, layers: [] } as Plan} calculateMetadata={meta} />
  </>
);
