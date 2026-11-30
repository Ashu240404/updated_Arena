import { useRef } from 'react'
import AboutIllustration from '../components/AboutIllustration'
import CountUp from '../components/CountUp'
import Footer from '../components/Footer'
import View from '../components/View'
import { useReveal } from '../hooks/useReveal'

const NUMS = [['◉', 'players', 'Players registered'], ['⚔', 'tournaments', 'Tournaments hosted'], ['❦', 'games', 'Games on Arena'], ['✦', 'joins', 'Slots booked']]
const FEATS = [
  ['⚔', 'Tournaments for every style', 'Solo, Duo and Squad events with clear slots and start times.'],
  ['⚡', 'Instant slot booking', 'Book in seconds and get approved straight away when slots are open.'],
  ['★', 'Live rankings and XP', 'Climb every leaderboard, earn XP and unlock badges.'],
  ['♛', 'Fair and admin-run', 'Every tournament is created and managed by the Arena admin team.'],
]

export default function About() {
  const root = useRef(null)
  useReveal(root)
  return (
    <View id="v-about" bright>
      <div ref={root} style={{ display: 'contents' }}>
        <div className="ab">
          <div className="ab-l">
            <div className="ab-top">
              <h2>About Us</h2>
              <div className="ab-box">
                <p>We are a passionate team of gamers who came together to build Arena, a community dedicated to everything gaming. With years of experience in the industry, we understand the thrill, excitement and camaraderie that competitive gaming brings.</p>
              </div>
            </div>
            <div className="ab-mis">
              <i />
              <h3>Our Mission</h3>
              <p>Our mission is to provide a platform where gamers from all walks of life can connect, compete and share their experiences, and immerse themselves in a vibrant gaming culture. We believe in the power of gaming to unite people, fuel creativity and inspire personal growth.</p>
            </div>
            <p className="ab-cr">3D model “Playstation 5 Dualsense” by AHarmlessPotato, licensed CC BY 4.0 (sketchfab.com).</p>
          </div>
          <div className="ab-r"><AboutIllustration /></div>
        </div>
        <div className="abx">
          <div className="hs-hd rv"><small>ARENA IN NUMBERS</small><h2>Join a growing community</h2></div>
          <div className="abn">
            {NUMS.map(([ic, k, label]) => (
              <div className="hn rv" key={k}><span className="hi">{ic}</span><CountUp k={k} /><small>{label}</small></div>
            ))}
          </div>
          <div className="hs-hd rv"><small>WHAT YOU GET</small><h2>Everything a gamer needs</h2></div>
          <div className="abf">
            {FEATS.map(([ic, t, d]) => (
              <div className="af rv" key={t}><i>{ic}</i><b>{t}</b><p>{d}</p></div>
            ))}
          </div>
        </div>
        <Footer />
      </div>
    </View>
  )
}
