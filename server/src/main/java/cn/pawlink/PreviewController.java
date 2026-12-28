package cn.pawlink;
import java.time.Instant;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

/** Local framework preview only. The production WeChat login and order flows are not enabled. */
@RestController
@RequestMapping("/api")
public class PreviewController implements ApplicationRunner {
    private final JdbcTemplate db;
    private final boolean demo;
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
    private final Map<String, Session> sessions = new ConcurrentHashMap<>();
    private record Session(long user, Instant expires) {}
    public record Login(String account, String password) {}

    public PreviewController(JdbcTemplate db, @Value("${paw.demo}") boolean demo) {
        this.db = db;
        this.demo = demo;
    }
    @Override @Transactional
    public void run(ApplicationArguments args) {
        if (!demo) return;
        if (count("category")==0) {
            for (String name: List.of("洗护","美容","寄养")) db.update("insert into category(name) values (?)", name);
        }
        if (count("app_user")==0) {
            String hash=encoder.encode("PawDemo!26");
            Map.of("admin","演示管理员","owner","宠物主人","worker","小林","newbie","小唐","rival","小周")
                .forEach((key,name)->db.update("insert into app_user(account,password_hash,name,role) values(?,?,?,?)",
                    key,hash,name,key.equals("admin")?"ADMIN":"USER"));
            db.update("insert into application(user_id,name,category_ids,start_time,end_time,status) select id,name,'[1,2,3]','08:00','20:00','APPROVED' from app_user where account in ('worker','rival')");
        }
    }
    private long count(String table) {return db.queryForObject("select count(*) from "+table, Long.class);}
    @GetMapping("/config") public Object config(){return Map.of("demo",demo,"stage","framework");}
    @GetMapping("/health") public Object health(){return Map.of("stage","framework","database",db.queryForObject("select 1",Integer.class)==1);}
    @PostMapping("/login")
    public Object login(@RequestBody Login body) {
        if (!demo || body.password()==null || body.password().length()>64) return denied();
        var rows=db.queryForList("select id,password_hash from app_user where account=? and enabled=1",body.account());
        if (rows.isEmpty() || !encoder.matches(body.password(),(String)rows.get(0).get("password_hash"))) return denied();
        long id=((Number)rows.get(0).get("id")).longValue();
        var token=UUID.randomUUID().toString();
        sessions.values().removeIf(s->s.expires().isBefore(Instant.now()));
        sessions.put("Bearer "+token,new Session(id,Instant.now().plusSeconds(7200)));
        return Map.of("token",token,"user",user(id));
    }
    private Object denied(){return ResponseEntity.status(401).body(Map.of("message","请使用有效的本地演示账号登录"));}
    private Map<String,Object> user(long id){
        var u=db.queryForMap("select id,name,role,enabled from app_user where id=?",id);
        var apps=db.queryForList("select * from application where user_id=? order by id desc limit 1",id);
        if(!apps.isEmpty()) apps.get(0).put("category_ids",List.of(1,2,3));
        u.put("provider",apps.isEmpty()?null:apps.get(0));
        return u;
    }
    @PostMapping("/logout") public Object logout(@RequestHeader(defaultValue="") String authorization){
        sessions.remove(authorization);
        return Map.of("ok",true);
    }
    @GetMapping("/me") public Object me(@RequestHeader(defaultValue="") String authorization){
        Session s=sessions.get(authorization);
        if (s==null || s.expires().isBefore(Instant.now())) return denied();
        return user(s.user());
    }
    @GetMapping("/categories") public Object categories(){
        return db.queryForList("select id,name,enabled from category where enabled=1 order by id");
    }
    @GetMapping("/admin/applications") public Object applications(@RequestHeader(defaultValue="") String authorization){
        Object actor=me(authorization);
        if (!(actor instanceof Map<?,?> u) || !"ADMIN".equals(u.get("role"))) return denied();
        var rows=db.queryForList("select * from application order by id desc");
        rows.forEach(row->row.put("category_ids",List.of(1,2,3)));
        return rows;
    }
}