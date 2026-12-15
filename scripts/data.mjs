import {execFileSync} from 'node:child_process'
export function metrics(login){
  const query = `query($login:String!){
    user(login:$login){
      followers{totalCount}
      contributionsCollection{
        totalCommitContributions totalPullRequestContributions totalIssueContributions
        contributionCalendar{weeks{contributionDays{date weekday contributionCount}}}
      }
      repositories(first:100,privacy:PUBLIC,ownerAffiliations:OWNER){
        totalCount nodes{stargazerCount isFork languages(first:20,orderBy:{field:SIZE,direction:DESC}){edges{size node{name color}}}}
      }
    }
  }`
  const {followers,contributionsCollection:c,repositories:r}=JSON.parse(execFileSync('gh',['api','graphql','-f','query='+query,'-f','login='+login])).data.user
  const days=c.contributionCalendar.weeks.flatMap(w=>w.contributionDays).slice(-365)
  let best=[],current=[],total=0
  for(const d of days){
    total+=d.contributionCount
    if(d.contributionCount)current.push(d)
    else if(d!==days.at(-1))current=[]
    if(current.length>best.length)best=current.slice()
  }
  let bytes={},sum=0,stars=0
  for(const repo of r.nodes){
    stars+=repo.stargazerCount
    if(!repo.isFork)for(const {size,node} of repo.languages.edges){
      bytes[node.name]=(bytes[node.name]||0)+size
      sum+=size
    }
  }
  let n=0
  const langs=Object.entries(bytes).sort((a,b)=>b[1]-a[1]).map(([name,b])=>{
    const start=Math.round(n*100/sum)
    n+=b
    return [name,Math.round(n*100/sum)-start]
  }).filter(l=>l[1])
  return {followers:followers.totalCount,days,best,current,total,langs,stats:[c.totalCommitContributions,c.totalPullRequestContributions,c.totalIssueContributions,stars,r.totalCount]}
}
