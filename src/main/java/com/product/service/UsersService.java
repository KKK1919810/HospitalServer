package com.product.service;

import com.product.common.PageResult;
import com.product.entity.Users;
import com.product.mapper.UsersMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

/**
 * 服务类
 * 
 * @author CodeGenerator
 * @date 2025-09-03 15:48:49
 */
@Service
public class UsersService {

    @Autowired
    private UsersMapper usersMapper;

    /**
     * 根据ID查询
     */
    public Users getById(Long id) {
        return usersMapper.selectById(id);
    }

    /**
     * 分页查询
     */
    public PageResult<Users> getPage(Integer page, Integer size, String username, String realName) {
        Integer offset = (page - 1) * size;
        // 检查是否有搜索条件
        boolean hasSearchCondition = (username != null && !username.trim().isEmpty()) || (realName != null && !realName.trim().isEmpty());

        List<Users> list;
        Integer total;

        if (hasSearchCondition) {
            // 使用带搜索条件的查询
            list = usersMapper.selectByPageWithSearch(offset, size, username, realName);
            total = usersMapper.countTotalWithSearch(username, realName);
        } else {
            // 使用普通分页查询
            list = usersMapper.selectByPage(offset, size);
            total = usersMapper.countTotal();
        }

        return new PageResult<>(list, total.longValue(), page, size);
    }

    /**
     * 查询所有
     */
    public List<Users> getList() {
        return usersMapper.selectAll();
    }

    /**
     * 新增
     */
    public void add(Users users) {
        usersMapper.insert(users);
    }

    /**
     * 更新
     */
    public void update(Users users) {
        usersMapper.update(users);
    }

    /**
     * 删除
     */
    public void delete(Long id) {
        usersMapper.deleteById(id);
    }

    /**
     * 用户登录
     */
    public Users login(String phone, String password) {
        System.out.println("jj phone = "+phone);
        System.out.println("jj password = "+password);
        Users user = usersMapper.selectByPhone(phone);
        System.out.println("jj user = "+user);
        if (user == null) {
            throw new RuntimeException("用户不存在");
        }
        if (!password.equals(user.getPassword())) {
            throw new RuntimeException("密码错误");
        }
        if (user.getStatus() == 0) {
            throw new RuntimeException("账号已被禁用");
        }
        return user;
    }

}
