import useBaseUrl from '@docusaurus/useBaseUrl';
import Translate from '@docusaurus/Translate';

export default function Ending() {
  const backgroundSrc = useBaseUrl('/img/headless/ending-bg.png');
  return (
    <div className="ending-container">
      <div className="ending-texts">
        <div className="ending-title1">
          <Translate description="Are you ready to use the">ending.ready.to.use</Translate>
        </div>
        <div className="ending-title2">
          <Translate description="headless Takeoff UI library?">ending.headless.library</Translate>
        </div>
      </div>
      <div>
        <img src={backgroundSrc} alt="" />
      </div>
    </div>
  );
}
