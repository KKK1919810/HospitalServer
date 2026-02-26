package com.product.controller;

import com.product.common.Result;
import com.product.common.PageResult;
import com.product.entity.Users;
import com.product.service.UsersService;
import com.product.dto.LoginResponse;
import com.product.dto.UserLoginRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 控制器
 * 
 * @author CodeGenerator
 * @date 2025-09-03 15:48:49
 */
@RestController
@RequestMapping("/users")
public class UsersController {

    @Autowired
    private UsersService usersService;

    /**
     * 根据ID查询
     */
    @GetMapping("/{id}")
    public Result<Users> getById(@PathVariable Long id) {
        Users result = usersService.getById(id);
        return Result.success(result);
    }

    /**
     * 分页查询
     */
    @GetMapping("/page")
    public Result<PageResult<Users>> getPage(@RequestParam(defaultValue = "1") Integer page,
                                                     @RequestParam(defaultValue = "10") Integer size,
                                                     @RequestParam(required = false) String username,
                                                     @RequestParam(required = false) String realName) {
        PageResult<Users> result = usersService.getPage(page, size, username, realName);
        return Result.success(result);
    }

    /**
     * 查询所有
     */
    @GetMapping("/list")
    public Result<List<Users>> getList() {
        List<Users> result = usersService.getList();
        return Result.success(result);
    }

    /**
     * 新增
     */
    @PostMapping
    public Result<String> add(@RequestBody Users users) {
        usersService.add(users);
        return Result.success("新增成功");
    }

    /**
     * 更新
     */
    @PutMapping
    public Result<String> update(@RequestBody Users users) {
        usersService.update(users);
        return Result.success("更新成功");
    }

    /**
     * 删除
     */
    @DeleteMapping("/{id}")
    public Result<String> delete(@PathVariable Long id) {
        usersService.delete(id);
        return Result.success("删除成功");
    }

    /**
     * 用户登录
     */
    @PostMapping("/login")
    public Result<LoginResponse> login(@RequestBody UserLoginRequest request) {
        try {
            Users user = usersService.login(request.getPhone(), request.getPassword());
            LoginResponse response = new LoginResponse(
                user.getId().intValue(),
                user.getUsername(),
                user.getRealName(),
                "user",
                user.getAvatar(),
                "user"
            );
            response.setPhone(user.getPhone());
            return Result.success(response);
        } catch (RuntimeException e) {
            return Result.error(e.getMessage());
        }
    }

}
