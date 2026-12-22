import { BuildGroup } from '../build/Build';
import SectionHead from '../components/SectionHead';
import { skills } from '../content';

/** Skills, one row per category, following the headings used in the CV. */
export default function Skills() {
  return (
    <BuildGroup as="section" id="skills" className="section skills">
      <div className="wrap">
        <SectionHead
          id="skills"
          title="Skills & Techniques"
          sub="From force fields to chromatography: computational, laboratory and pharmaceutical practice."
        />

        <div className="skill-table">
          {skills.map((group) => (
            <section className="skill-row" key={group.category} data-b>
              <h3>{group.category}</h3>
              <ul>
                {group.skills.map((skill) => (
                  <li key={skill.title}>
                    <p className="skill-name">{skill.title}</p>
                    {skill.items && <p className="skill-items">{skill.items.join(', ')}</p>}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </BuildGroup>
  );
}
