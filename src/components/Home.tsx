import type { CSSProperties, ReactNode } from "react";
import type { Dict, Locale } from "@/i18n";
import { art } from "@/draw/art";
import { icon, menuHtml, tileHtml, windowHtml, type App } from "@/draw/windows";
import type { Phase } from "@/lib/product";
import { Drawn } from "./Drawn";
import { HomeScenes } from "./HomeScenes";
import { Install } from "./Install";
import { Rich } from "./Rich";
import { Stack, type Plateau } from "./Stack";
import "@/draw/draw.css";
import "./home.css";

const phases: Phase[] = ["day", "dawn", "evening"];
const line: App[] = ["files", "memos", "preview", "activity", "screenshot", "settings", "store"];

/** A row of the .says pattern that leads to another page. */
const More = ({ href, text }: { href: string; text: string[] }) => (
  <a className="more" href={href}>
    <b>{text[0]}</b>
    <p>{text[1]}</p>
  </a>
);

const Row = ({ title, children }: { title: string; children: ReactNode }) => (
  <div>
    <h3>{title}</h3>
    {children}
  </div>
);

export function Home({ t, lang }: { t: Dict; lang: Locale }) {
  const { home: h, desk: d } = t;
  const { gestures: g, form: f, day, trust, origin } = h;
  const layerTones = ["green", "lichen", "surface", "gold", "terre"];
  const commands = ["pacman-key --lsign-key", "/etc/pacman.d/grassfield.conf", "pacman -S grassfield-desktop …", "grassfield-login set grassfield", "plymouth-set-default-theme grassfield"];

  const plateaus: Plateau[] = [
    {
      id: "try", title: g.title, note: g.note, tone: "surface",
      body: (
        <div className="test">
          <div className="ask">
            <div>
              <h3 id="q">{g.tasks[0]![0]}</h3>
              <p id="hint">{g.still}</p>
            </div>
            <div className="act">
              <span id="more" hidden>
                <button type="button" className="btn" id="see-all">{g.all}</button>
                <button type="button" className="btn" id="find">{g.search}</button>
              </span>
              <button type="button" className="btn" id="show">{g.show}</button>
            </div>
          </div>
          <div className="score" id="score" role="img" aria-label={`0 ${g.score}`}>
            {g.tasks.map((k) => <i key={k[0]} />)}
          </div>
          <div className="screen">
            <div className="desk full" id="desk-try">
              <Drawn className="wall" html={art("day", "tw")} />
              <div className="veil" />
              <div className="names" aria-hidden="true">
                {d.desktops.map((name, i) => (
                  <div key={name} className={i ? undefined : "cur"}>
                    <Drawn html={art(phases[i]!, `n${i}`, 320, 200)} />
                    {name}
                  </div>
                ))}
              </div>
              <Drawn html={menuHtml(d)} />
              <div className="dock" aria-hidden="true"><Drawn as="span" className="contents" html={line.map((a) => icon(a)).join("")} /></div>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "form", title: f.title, note: f.note, tone: "lichen",
      body: (
        <div className="zoom" id="zoom">
          <div className="stage">
            <div className="view" id="view"><div className="cam" id="cam" aria-hidden="true" /></div>
            <div className="cues">
              {f.cues.map(([title, text], i) => (
                <div className={i ? "cue" : "cue on"} key={title}>
                  <h3>{title}</h3>
                  <div>
                    <p>{text}</p>
                    {i === 3 && (
                      <div className="seg" role="radiogroup" aria-label={f.material} id="material">
                        {["opaque", "mist", "light"].map((level, j) => (
                          <button key={level} type="button" role="radio" aria-checked={level === "mist"} data-level={level}>{f.materials[j]}</button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "day", title: day.title, note: day.note, tone: "lake",
      body: (
        <>
          <div className="work">
            <h3>{day.heading}</h3>
            <div className="tiers" id="tiers" role="group" aria-label={day.tiersLabel}>
              {day.tiers.map(({ name, panes }, i) => (
                <button
                  key={name} type="button" className="tier" aria-pressed={i === 0}
                  style={{ "--d": i, "--plate": ["var(--mist)", "var(--gold)", "var(--lichen)"][i], "--gc": ["1.5fr 1fr", "1fr 1.6fr", "1fr 1fr"][i] } as CSSProperties}
                >
                  <b>{name}</b>
                  <span className="mini" aria-hidden="true">
                    {panes.map((text, j) => (text ? <span key={j} className={i === 2 ? "dark" : undefined}>{text}</span> : <Drawn as="span" key={j} className="art" html={art("evening", "ti")} />))}
                  </span>
                </button>
              ))}
            </div>
          </div>
          <div className="seven">
            <div aria-live="polite">
              <h3 id="app-name">{d.apps.files}</h3>
              <p id="app-text">{day.seven.files}</p>
            </div>
            <div className="show7" id="show7" inert dangerouslySetInnerHTML={{ __html: windowHtml("files", d, "s7", "on") }} />
            <dl className="flat all7">{line.map((a) => <div key={a}><dt>{d.apps[a]}</dt><dd>{day.seven[a as keyof typeof day.seven]}</dd></div>)}</dl>
            <div className="line7" id="line7" role="group" aria-label={day.sevenLabel} dangerouslySetInnerHTML={{ __html: line.map((a) => tileHtml(a, d)).join("") }} />
          </div>
          <div className="says">
            <Row title={day.desktops}>
              <div className="names3">
                {d.desktops.map((name, i) => <div key={name}><Drawn html={art(phases[i]!, `d${i}`, 320, 200)} />{name}</div>)}
              </div>
            </Row>
            <Row title={day.thread}>
              <ul className="thread">{d.news.map(([at, what]) => <li key={at}><b>{at}</b>{what}</li>)}</ul>
            </Row>
            <Row title={day.calm}>
              <button type="button" className="calm" id="calm" role="switch" aria-checked="false"><i /><span>{day.calmOff}</span></button>
            </Row>
            <Row title={day.glance}>
              <button type="button" className="space" id="space" aria-pressed="false">
                <Drawn as="span" className="ph" html={art("dawn", "gl")} />
                <kbd>{d.space}</kbd>
              </button>
            </Row>
            <More href={`/${lang}/desktop/`} text={day.moreDesktop} />
            <More href={`/${lang}/apps/`} text={day.moreApps} />
          </div>
        </>
      ),
    },
    {
      id: "trust", title: trust.title, note: trust.note, tone: "forest",
      body: (
        <>
          <div className="safe">
            <div className="vow">
              <h3>{trust.heading}</h3>
              <p>{trust.body}</p>
              <div className="way" role="radiogroup" aria-label={trust.way} id="way">
                <button type="button" role="radio" aria-checked="true">{trust.enter}</button>
                <button type="button" role="radio" aria-checked="false">{trust.leave}</button>
              </div>
              <p className="run" aria-live="polite">
                <code id="way-command">bash grassfield-install.sh</code>
                <span id="way-say">{trust.enterSay}</span>
              </p>
              <p className="run flat"><code>bash grassfield-install.sh --uninstall</code>{trust.leaveSay}</p>
            </div>
            {/* The last thing laid down is on top: the list reads from the top, so it counts down. */}
            <ol className="layers" id="layers" reversed>
              {trust.layers.map((name, i) => <li key={name} data-tone={layerTones[i]}><b>{name}</b><code>{commands[i]}</code></li>).reverse()}
            </ol>
            <p className="base"><b>Omarchy</b><span>{trust.base}</span></p>
          </div>
          <div className="says">
            <Row title={trust.tiling}>
              <div className="ans">
                <p><Rich>{trust.tilingBody}</Rich></p>
                <button type="button" className="tl" id="tl" data-n="0" aria-label={trust.tilingTry}><i /><i /><i /></button>
              </div>
            </Row>
            {trust.questions.map(([q, a]) => <Row title={q!} key={q}><p><Rich>{a!}</Rich></p></Row>)}
            <More href={`/${lang}/security/`} text={trust.more} />
          </div>
        </>
      ),
    },
    {
      id: "origin", title: origin.title, note: origin.note, tone: "terre",
      body: (
        <>
          <div className="land">
            <svg className="giant" aria-hidden="true"><use href="#mark" /></svg>
            <svg className="relief" id="relief" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true"><path /></svg>
            <div className="txt">
              <h3>{origin.heading}</h3>
              <p>{origin.body} <span className="acts">{origin.touch}</span></p>
            </div>
          </div>
          <div className="sounds" id="sounds" role="group" aria-label={origin.soundsLabel}>
            {Object.entries(origin.sounds).map(([id, name]) => <button key={id} type="button" data-sound={id}>{name}</button>)}
          </div>
        </>
      ),
    },
  ];

  return (
    <>
      <Stack
        t={t} lang={lang} path="" plateaus={plateaus} install={<Install t={t.site.install} lang={lang} />}
        first={
          <div className="hero">
            <h1>{h.h1[0]} <br />{h.h1[1]} <br className="sm" />{h.h1[2]}</h1>
            <p>{h.lead}</p>
            <div className="desk" id="desk-hero">
              <div className="dock" aria-hidden="true"><Drawn as="span" className="contents" html={line.map((a) => icon(a)).join("")} /></div>
            </div>
          </div>
        }
      />
      <HomeScenes desk={d} home={{ gestures: g, form: f, day, trust }} lang={lang} />
    </>
  );
}
