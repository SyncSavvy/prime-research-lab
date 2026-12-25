// g++ -O3 -std=c++17 experiments/cpp/qst0012_scan.cpp -o /tmp/scan && /tmp/scan
#include <algorithm>
#include <cassert>
#include <iostream>
#include <vector>
using namespace std;
int main(){
    constexpr int N=1000000;
    int off[1001]={}, old[1001]={}, dx[]={1,0,-1,0}, dy[]={0,1,0,-1};
    for(int a=1;a<=1000;a++)for(int j=1;j<=a;j++)off[a]+=a*a/j;
    int comp=0, allowed=0, tip=0, single=0, m=1;
    vector<int> support, multi, directed;
    for(int n=2;n<=N;n++){
        bool birth=(m+1)*(m+1)==n;
        int D=birth, x=0,y=0,h=0,joints=0,cur[1001];
        for(int a=1;a<=m;a++){
            h+=n/a;
            int u=cur[a]=(h-off[a])&3,v=(old[a]+1)&3;
            int r=dx[u]-dx[v],s=dy[u]-dy[v];
            D+=r*r+s*s; x+=r; y+=s;
            if(a>1 && n%a==0)joints++;
        }
        if(birth){cur[++m]=0;x++;}
        int E=x*x+y*y;
        assert(birth ? E%2==1 : E%4==D%4);
        if(D)comp++;
        if(D && D%4==0)allowed++;
        if(D && !E){
            tip++;single+=joints==1;
            vector<pair<int,int>> edges[2];
            for(int k=0;k<2;k++){
                int z=0;
                for(int a=1;a<=m;a++){
                    int u=k?cur[a]:(old[a]+1)&3;
                    int t=z+dx[u]*4096+dy[u];
                    edges[k].emplace_back(z,t);z=t;
                }
                sort(edges[k].begin(),edges[k].end());
            }
            if(edges[0]==edges[1])directed.push_back(n);
            for(auto &v:edges){
                for(auto &e:v)if(e.first>e.second)swap(e.first,e.second);
                sort(v.begin(),v.end());
            }
            if(edges[0]==edges[1])multi.push_back(n);
            for(auto &v:edges)v.erase(unique(v.begin(),v.end()),v.end());
            if(edges[0]==edges[1])support.push_back(n);
        }
        copy(cur+1,cur+m+1,old+1);
    }
    cout<<"N "<<N<<" composites "<<comp<<" positive_D_multiple_4 "<<allowed<<" same_tip "<<tip<<" one_joint_same_tip "<<single<<'\n';
    auto show=[](const char* name,const vector<int>& v){cout<<name<<" "<<v.size();for(int n:v)cout<<" "<<n;cout<<'\n';};
    show("same_support",support);show("same_multiplicities",multi);show("same_directed_multiset",directed);
}
